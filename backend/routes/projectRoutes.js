const express = require("express");
const Project = require("../models/Project");
const checkAuth = require("../middleware/auth");
const checkRole = require("../middleware/role");
const {
  saveAudit,
  sendOrgNotification,
  escapeRegex,
} = require("../utils/audit");

const router = express.Router();

router.get("/", checkAuth, async (req, res) => {
  try {
    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 5;

    if (page < 1) page = 1;
    if (limit < 1) limit = 1;
    if (limit > 50) limit = 50;

    let search = req.query.search || "";
    let status = req.query.status || "";
    let priority = req.query.priority || "";

    let query = {
      organizationId: req.orgId,
    };

    if (search) {
      let value = escapeRegex(search);

      query.$or = [
        {
          title: {
            $regex: value,
            $options: "i",
          },
        },
        {
          description: {
            $regex: value,
            $options: "i",
          },
        },
      ];
    }

    if (status) {
      query.status = status;
    }

    if (priority) {
      query.priority = priority;
    }

    let total = await Project.countDocuments(
      query
    );

    let rows = await Project.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      data: rows,
      total: total,
      page: page,
      totalPages:
        Math.ceil(total / limit) || 1,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to load projects.",
    });
  }
});

router.post(
  "/",
  checkAuth,
  checkRole("admin", "manager"),
  async (req, res) => {
    try {
      if (!req.body.title) {
        return res.status(400).json({
          message: "Project title is required.",
        });
      }

      let item = await Project.create({
        organizationId: req.orgId,
        title: req.body.title,
        description:
          req.body.description || "",
        status:
          req.body.status || "planned",
        priority:
          req.body.priority || "medium",
        budget:
          Number(req.body.budget) || 0,
        createdBy: req.user._id,
      });

      await saveAudit(
        req,
        "CREATE_PROJECT",
        "Projects",
        "Created project: " + item.title
      );

      sendOrgNotification(
        req,
        "New Project",
        item.title + " created",
        "success"
      );

      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({
        message: "Failed to create project.",
      });
    }
  }
);

router.put(
  "/:id",
  checkAuth,
  checkRole("admin", "manager"),
  async (req, res) => {
    try {
      let item = await Project.findById(
        req.params.id
      );

      if (!item) {
        return res.status(404).json({
          message: "Project not found.",
        });
      }

      if (
        String(item.organizationId) !==
        String(req.orgId)
      ) {
        await saveAudit(
          req,
          "CROSS_TENANT_ATTEMPT",
          "Project:" + req.params.id,
          "Cross-org project edit",
          "DENIED"
        );

        return res.status(403).json({
          message: "Access denied.",
        });
      }

      if (req.body.title) {
        item.title = req.body.title;
      }

      if (
        req.body.description !== undefined
      ) {
        item.description =
          req.body.description;
      }

      if (req.body.status) {
        item.status = req.body.status;
      }

      if (req.body.priority) {
        item.priority =
          req.body.priority;
      }

      if (
        req.body.budget !== undefined
      ) {
        item.budget = Number(
          req.body.budget
        );
      }

      await item.save();

      await saveAudit(
        req,
        "UPDATE_PROJECT",
        "Projects",
        "Updated project: " + item.title
      );

      sendOrgNotification(
        req,
        "Project Updated",
        item.title +
          " is now " +
          item.status,
        "info"
      );

      res.json(item);
    } catch (error) {
      res.status(500).json({
        message: "Failed to update project.",
      });
    }
  }
);

router.delete(
  "/:id",
  checkAuth,
  checkRole("admin", "manager"),
  async (req, res) => {
    try {
      let item = await Project.findById(
        req.params.id
      );

      if (!item) {
        return res.status(404).json({
          message: "Project not found.",
        });
      }

      if (
        String(item.organizationId) !==
        String(req.orgId)
      ) {
        await saveAudit(
          req,
          "CROSS_TENANT_ATTEMPT",
          "Project:" + req.params.id,
          "Cross-org project delete",
          "DENIED"
        );

        return res.status(403).json({
          message: "Access denied.",
        });
      }

      await item.deleteOne();

      await saveAudit(
        req,
        "DELETE_PROJECT",
        "Projects",
        "Deleted project: " + item.title
      );

      res.json({
        message: "Project deleted.",
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to delete project.",
      });
    }
  }
);

module.exports = router;