const express = require("express");
const Finance = require("../models/Finance");
const checkAuth = require("../middleware/auth");
const checkRole = require("../middleware/role");

const {
  saveAudit,
  sendOrgNotification,
  escapeRegex,
} = require("../utils/audit");

const router = express.Router();

router.get(
  "/",
  checkAuth,
  checkRole("admin", "manager"),
  async (req, res) => {
    try {
      let page = Number(req.query.page) || 1;
      let limit = Number(req.query.limit) || 5;

      if (page < 1) page = 1;
      if (limit < 1) limit = 1;
      if (limit > 50) limit = 50;

      let findData = {
        organizationId: req.orgId,
      };

      let search = req.query.search || "";

      if (search) {
        let word = escapeRegex(search);

        findData.$or = [
          {
            title: {
              $regex: word,
              $options: "i",
            },
          },
          {
            notes: {
              $regex: word,
              $options: "i",
            },
          },
        ];
      }

      if (req.query.type) {
        findData.type = req.query.type;
      }

      if (req.query.category) {
        findData.category =
          req.query.category;
      }

      let total =
        await Finance.countDocuments(
          findData
        );

      let list = await Finance.find(
        findData
      )
        .sort({ date: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

      let allList = await Finance.find({
        organizationId: req.orgId,
      });

      let income = 0;
      let expense = 0;

      for (let i = 0; i < allList.length; i++) {
        let row = allList[i];

        if (row.type === "income") {
          income = income + row.amount;
        } else {
          expense = expense + row.amount;
        }
      }

      res.json({
        data: list,
        total: total,
        page: page,
        totalPages:
          Math.ceil(total / limit) || 1,
        summary: {
          totalIncome: income,
          totalExpense: expense,
          balance: income - expense,
        },
      });
    } catch (err) {
      res.status(500).json({
        message:
          "Failed to load financial records.",
      });
    }
  }
);

router.post(
  "/",
  checkAuth,
  checkRole("admin", "manager"),
  async (req, res) => {
    try {
      let body = req.body;

      if (
        !body.title ||
        !body.type ||
        body.amount === undefined
      ) {
        return res.status(400).json({
          message:
            "Title, type, and amount are required.",
        });
      }

      let data = await Finance.create({
        organizationId: req.orgId,
        title: body.title,
        type: body.type,
        category:
          body.category || "General",
        amount: Number(body.amount),
        date: body.date
          ? new Date(body.date)
          : new Date(),
        notes: body.notes || "",
        createdBy: req.user._id,
      });

      await saveAudit(
        req,
        "CREATE_FINANCE",
        "Finance",
        "Added " +
          body.type +
          ": " +
          body.title +
          " ($" +
          body.amount +
          ")"
      );

      sendOrgNotification(
        req,
        "Finance Entry",
        body.type.toUpperCase() +
          ": " +
          body.title +
          " ($" +
          body.amount +
          ")",
        "info"
      );

      res.status(201).json(data);
    } catch (err) {
      res.status(500).json({
        message:
          "Failed to add financial record.",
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
      let data = await Finance.findById(
        req.params.id
      );

      if (!data) {
        return res.status(404).json({
          message: "Record not found.",
        });
      }

      if (
        String(data.organizationId) !==
        String(req.orgId)
      ) {
        await saveAudit(
          req,
          "CROSS_TENANT_ATTEMPT",
          "Finance:" + req.params.id,
          "Cross-org finance delete",
          "DENIED"
        );

        return res.status(403).json({
          message: "Access denied.",
        });
      }

      await data.deleteOne();

      await saveAudit(
        req,
        "DELETE_FINANCE",
        "Finance",
        "Deleted record: " + data.title
      );

      res.json({
        message: "Financial record deleted.",
      });
    } catch (err) {
      res.status(500).json({
        message:
          "Failed to delete record.",
      });
    }
  }
);
module.exports = router;