const express = require("express");
const path = require("path");
const fs = require("fs");

const Document = require("../models/Document");

const auth = require("../middleware/auth");
const allowRole = require("../middleware/role");
const upload = require("../middleware/upload");

const { addLog, sendAlert } = require("../utils/log");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    let search = req.query.search || "";
    let category = req.query.category || "";

    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 5;

    let findObj = {
      organizationId: req.orgId,
    };

    if (req.user.role === "employee") {
      findObj.category = {
        $in: ["general", "hr"],
      };
    }

    if (search) {
      let txt = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      findObj.$or = [
        {
          title: {
            $regex: txt,
            $options: "i",
          },
        },
        {
          originalName: {
            $regex: txt,
            $options: "i",
          },
        },
      ];
    }

    if (category) {
      if (
        req.user.role === "employee" &&
        (category === "confidential" ||
          category === "finance")
      ) {
        return res.status(403).json({
          message: "Restricted category",
        });
      }

      findObj.category = category;
    }

    let totalRows =
      await Document.countDocuments(
        findObj
      );

    let list = await Document.find(
      findObj
    )
      .sort({
        createdAt: -1,
      })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      data: list,
      total: totalRows,
      page: page,
      totalPages:
        Math.ceil(totalRows / limit) || 1,
    });
  } catch (err) {
    res.status(500).json({
      message: "Failed to load documents",
    });
  }
});

router.post(
  "/",
  auth,
  allowRole("admin", "manager"),
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Select a file first",
        });
      }

      let fileData =
        await Document.create({
          organizationId: req.orgId,
          title:
            req.body.title ||
            req.file.originalname,
          category:
            req.body.category ||
            "general",
          originalName:
            req.file.originalname,
          storedName: req.file.filename,
          mimeType: req.file.mimetype,
          size: req.file.size,
          uploadedBy: req.user._id,
        });

      await addLog(
        req,
        "UPLOAD_DOC",
        "Documents",
        fileData.title
      );

      sendAlert(
        req,
        "File Uploaded",
        fileData.title + " uploaded",
        "success"
      );

      res.status(201).json(fileData);
    } catch (err) {
      res.status(500).json({
        message: "Upload failed",
      });
    }
  }
);

router.get(
  "/:id/download",
  auth,
  async (req, res) => {
    try {
      let fileData =
        await Document.findById(
          req.params.id
        );

      if (!fileData) {
        return res.status(404).json({
          message: "File not found",
        });
      }

      if (
        fileData.organizationId.toString() !==
        req.orgId.toString()
      ) {
        await addLog(
          req,
          "CROSS_TENANT_ATTEMPT",
          "Document:" + req.params.id,
          "Cross-org download",
          "DENIED"
        );

        return res.status(403).json({
          message: "Access denied",
        });
      }

      if (
        req.user.role === "employee" &&
        (fileData.category ===
          "confidential" ||
          fileData.category ===
            "finance")
      ) {
        await addLog(
          req,
          "DOWNLOAD_DENIED",
          "Documents",
          fileData.title,
          "DENIED"
        );

        return res.status(403).json({
          message:
            "Confidential files are restricted",
        });
      }

      let fullPath = path.join(
        __dirname,
        "..",
        "uploads",
        fileData.storedName
      );

      if (!fs.existsSync(fullPath)) {
        return res.status(404).json({
          message: "File missing",
        });
      }

      await addLog(
        req,
        "DOWNLOAD_DOC",
        "Documents",
        fileData.originalName
      );

      res.download(
        fullPath,
        fileData.originalName
      );
    } catch (err) {
      res.status(500).json({
        message: "Download failed",
      });
    }
  }
);

router.delete(
  "/:id",
  auth,
  allowRole("admin"),
  async (req, res) => {
    try {
      let fileData =
        await Document.findById(
          req.params.id
        );

      if (!fileData) {
        return res.status(404).json({
          message: "File not found",
        });
      }

      if (
        fileData.organizationId.toString() !==
        req.orgId.toString()
      ) {
        await addLog(
          req,
          "CROSS_TENANT_ATTEMPT",
          "Document:" + req.params.id,
          "Cross-org delete",
          "DENIED"
        );

        return res.status(403).json({
          message: "Access denied",
        });
      }

      let fullPath = path.join(
        __dirname,
        "..",
        "uploads",
        fileData.storedName
      );

      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }

      await fileData.deleteOne();

      await addLog(
        req,
        "DELETE_DOC",
        "Documents",
        fileData.title
      );

      res.json({
        message: "Deleted",
      });
    } catch (err) {
      res.status(500).json({
        message: "Delete failed",
      });
    }
  }
);
module.exports = router;