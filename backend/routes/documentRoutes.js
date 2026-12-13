const express = require("express");
const path = require("path");
const fs = require("fs");

const Document = require("../models/Document");

const checkAuth = require("../middleware/auth");
const checkRole = require("../middleware/role");
const upload = require("../middleware/upload");

const {
  saveAudit,
  sendOrgNotification,
  escapeRegex,
} = require("../utils/audit");

const router = express.Router();

router.get("/", checkAuth, async (req, res) => {
  try {
    let search = req.query.search || "";
    let category = req.query.category || "";

    let page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 5;

    if (page < 1) page = 1;
    if (limit < 1) limit = 1;
    if (limit > 50) limit = 50;

    let query = {
      organizationId: req.orgId,
    };

    if (req.user.role === "employee") {
      query.category = {
        $in: ["general", "hr"],
      };
    }

    if (search) {
      let word = escapeRegex(search);

      query.$or = [
        {
          title: {
            $regex: word,
            $options: "i",
          },
        },
        {
          originalName: {
            $regex: word,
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
          message: "Not allowed",
        });
      }

      query.category = category;
    }

    let count =
      await Document.countDocuments(
        query
      );

    let files = await Document.find(query)
      .sort({
        createdAt: -1,
      })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      data: files,
      total: count,
      page: page,
      totalPages:
        Math.ceil(count / limit) || 1,
    });
  } catch (err) {
    res.status(500).json({
      message: "Failed to load documents",
    });
  }
});

router.post(
  "/",
  checkAuth,
  checkRole("admin", "manager"),
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Choose a file",
        });
      }

      let fileTitle =
        req.body.title ||
        req.file.originalname;

      let fileCategory =
        req.body.category || "general";

      let fileData =
        await Document.create({
          organizationId: req.orgId,
          title: fileTitle,
          category: fileCategory,
          originalName:
            req.file.originalname,
          storedName: req.file.filename,
          mimeType: req.file.mimetype,
          size: req.file.size,
          uploadedBy: req.user._id,
        });

      await saveAudit(
        req,
        "UPLOAD_DOCUMENT",
        "Documents",
        "Uploaded " +
          fileData.title
      );

      sendOrgNotification(
        req,
        "Document Uploaded",
        fileData.title +
          " uploaded",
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
  checkAuth,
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
        String(fileData.organizationId) !==
        String(req.orgId)
      ) {
        await saveAudit(
          req,
          "CROSS_TENANT_ATTEMPT",
          "Document:" + req.params.id,
          "Cross org download",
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
        await saveAudit(
          req,
          "DOWNLOAD_DENIED",
          "Documents",
          fileData.title,
          "DENIED"
        );

        return res.status(403).json({
          message: "File restricted",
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

      await saveAudit(
        req,
        "DOWNLOAD_DOCUMENT",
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
  checkAuth,
  checkRole("admin"),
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
        String(fileData.organizationId) !==
        String(req.orgId)
      ) {
        await saveAudit(
          req,
          "CROSS_TENANT_ATTEMPT",
          "Document:" + req.params.id,
          "Cross org delete",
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

      await saveAudit(
        req,
        "DELETE_DOCUMENT",
        "Documents",
        "Deleted " +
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