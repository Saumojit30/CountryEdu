const express = require("express");
const Finance = require("../models/Finance");
const auth = require("../middleware/auth");
const allowRole = require("../middleware/role");
const { addLog, sendAlert } = require("../utils/log");

const router = express.Router();

router.get("/", auth, allowRole("admin", "manager"), async (req, res) => {
  try {
    let findObj = {
      organizationId: req.orgId,
    };

    let search = req.query.search || "";

    if (search) {
      let value = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      findObj.$or = [
        {
          title: {
            $regex: value,
            $options: "i",
          },
        },
        {
          notes: {
            $regex: value,
            $options: "i",
          },
        },
      ];
    }

    if (req.query.type) {
      findObj.type = req.query.type;
    }

    if (req.query.category) {
      findObj.category = req.query.category;
    }

    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 5;

    let total = await Finance.countDocuments(
      findObj
    );

    let list = await Finance.find(findObj)
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    let allData = await Finance.find({
      organizationId: req.orgId,
    });

    let income = 0;
    let expense = 0;

    for (let i = 0; i < allData.length; i++) {
      if (allData[i].type === "income") {
        income += allData[i].amount;
      } else {
        expense += allData[i].amount;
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
      message: "Failed to load finance data",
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

      if (
        !body.title ||
        !body.type ||
        body.amount === undefined
      ) {
        return res.status(400).json({
          message:
            "Title, type and amount required",
        });
      }

      let newItem = await Finance.create({
  organizationId: req.orgId,
  title: req.body.title,
  type: req.body.type,
  category: req.body.category || "General",
  amount: Number(req.body.amount),
  date: req.body.date
    ? new Date(req.body.date)
    : new Date(),
  notes: req.body.notes || "",
  createdBy: req.user._id,
});

      await addLog(
        req,
        "CREATE_FINANCE",
        "Finance",
        body.type +
          ": " +
          body.title +
          " ($" +
          body.amount +
          ")"
      );

      sendAlert(
        req,
        "Finance Entry",
        body.title +
          " ($" +
          body.amount +
          ")",
        "info"
      );

      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({
        message: "Could not save entry",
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
      let item = await Finance.findById(
        req.params.id
      );

      if (!item) {
        return res.status(404).json({
          message: "Not found",
        });
      }

      if (
        item.organizationId.toString() !==
        req.orgId.toString()
      ) {
        await addLog(
          req,
          "CROSS_TENANT_ATTEMPT",
          "Finance:" + req.params.id,
          "Cross-org delete",
          "DENIED"
        );

        return res.status(403).json({
          message: "Access denied",
        });
      }

      await item.deleteOne();

      await addLog(
        req,
        "DELETE_FINANCE",
        "Finance",
        "Deleted " + item.title
      );

      res.json({
        message: "Deleted",
      });
    } catch (error) {
      res.status(500).json({
        message: "Delete failed",
      });
    }
  }
);
module.exports = router;