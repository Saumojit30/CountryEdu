const express = require("express");
const Project = require("../models/Project");
const auth = require("../middleware/auth");
const allowRole = require("../middleware/role");
const { addLog, sendAlert } = require("../utils/log");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    let search = req.query.search || "";
    let status = req.query.status || "";
    let priority = req.query.priority || "";

    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 5;

    let findData = {
      organizationId: req.orgId,
    };

    if (search !== "") {
      let safeText = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      findData.$or = [
        {
          title: {
            $regex: safeText,
            $options: "i",
          },
        },
        {
          description: {
            $regex: safeText,
            $options: "i",
          },
        },
      ];
    }

    if (status !== "") {
      findData.status = status;
    }

    if (priority !== "") {
      findData.priority = priority;
    }

    let count = await Project.countDocuments(
      findData
    );

    let items = await Project.find(findData)
      .sort({
        createdAt: -1,
      })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      data: items,
      total: count,
      page: page,
      totalPages:
        Math.ceil(count / limit) || 1,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to load projects",
    });
  }
});

router.post(
  "/",
  auth,
  allowRole("admin", "manager"),
  async (req, res) => {
    try {
      const body = req.body;

      if (!body.title) {
        return res.status(400).json({
          message: "Title required",
        });
      }

      const projectData =
        await Project.create({
          organizationId: req.orgId,
          title: body.title,
          description:
            body.description || "",
          status: body.status || "planned",
          priority:
            body.priority || "medium",
          budget:
            Number(body.budget) || 0,
          createdBy: req.user._id,
        });

      await addLog(
        req,
        "CREATE_PROJECT",
        "Projects",
        "Created " + projectData.title
      );

      sendAlert(
        req,
        "New Project",
        projectData.title + " created",
        "success"
      );

      res.status(201).json(projectData);
    } catch (error) {
      res.status(500).json({
        message: "Could not create project",
      });
    }
  }
);

router.put(
  "/:id",
  auth,
  allowRole("admin", "manager"),
  async (req, res) => {
    try {
      let projectData =
        await Project.findById(req.params.id);

      if (!projectData) {
        return res.status(404).json({
          message: "Project not found",
        });
      }

      if (
        String(projectData.organizationId) !==
        String(req.orgId)
      ) {
        await addLog(
          req,
          "CROSS_TENANT_ATTEMPT",
          "Project:" + req.params.id,
          "Cross-org edit",
          "DENIED"
        );

        return res.status(403).json({
          message: "Access denied",
        });
      }

      if (req.body.title) {
        projectData.title =
          req.body.title;
      }

      if (
        req.body.description !== undefined
      ) {
        projectData.description =
          req.body.description;
      }

      if (req.body.status) {
        projectData.status =
          req.body.status;
      }

      if (req.body.priority) {
        projectData.priority =
          req.body.priority;
      }

      if (
        req.body.budget !== undefined
      ) {
        projectData.budget = Number(
          req.body.budget
        );
      }

      await projectData.save();

      await addLog(
        req,
        "UPDATE_PROJECT",
        "Projects",
        "Updated " + projectData.title
      );

      sendAlert(
        req,
        "Project Updated",
        projectData.title +
          " is " +
          projectData.status,
        "info"
      );

      res.json(projectData);
    } catch (error) {
      res.status(500).json({
        message: "Update failed",
      });
    }
  }
);

router.delete(
  "/:id",
  auth,
  allowRole("admin", "manager"),
  async (req, res) => {
    try {
      let projectData =
        await Project.findById(req.params.id);

      if (!projectData) {
        return res.status(404).json({
          message: "Project not found",
        });
      }

      if (
        String(projectData.organizationId) !==
        String(req.orgId)
      ) {
        await addLog(
          req,
          "CROSS_TENANT_ATTEMPT",
          "Project:" + req.params.id,
          "Cross-org delete",
          "DENIED"
        );

        return res.status(403).json({
          message: "Access denied",
        });
      }

      await projectData.deleteOne();

      await addLog(
        req,
        "DELETE_PROJECT",
        "Projects",
        "Deleted " + projectData.title
      );

      res.json({
        message: "Project deleted",
      });
    } catch (error) {
      res.status(500).json({
        message: "Delete failed",
      });
    }
  }
);
module.exports = router;