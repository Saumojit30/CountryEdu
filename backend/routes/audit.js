const express = require("express");
const AuditLog = require("../models/AuditLog");
const auth = require("../middleware/auth");
const allowRole = require("../middleware/role");

const router = express.Router();

router.get("/", auth, allowRole("admin"), async (req, res) => {
  try {
    const search = req.query.search || "";
    const status = req.query.status || "";

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    let filter = {
      organizationId: req.orgId,
    };

    if (search) {
      let value = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        {
          userEmail: {
            $regex: value,
            $options: "i",
          },
        },
        {
          action: {
            $regex: value,
            $options: "i",
          },
        },
        {
          details: {
            $regex: value,
            $options: "i",
          },
        },
      ];
    }

    if (status) {
      filter.status = status;
    }

    const totalLogs =
      await AuditLog.countDocuments(filter);

    const logs = await AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      data: logs,
      total: totalLogs,
      page: page,
      totalPages:
        Math.ceil(totalLogs / limit) || 1,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to load logs",
    });
  }
});
module.exports = router;