const express = require("express");
const AuditLog = require("../models/AuditLog");
const checkAuth = require("../middleware/auth");
const checkRole = require("../middleware/role");
const { escapeRegex } = require("../utils/audit");

const router = express.Router();

router.get("/", checkAuth, checkRole("admin"), async (req, res) => {
  try {
    let searchText = req.query.search || "";
    let status = req.query.status || "";
    let action = req.query.action || "";

    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 10;

    if (page < 1) page = 1;
    if (limit < 1) limit = 1;
    if (limit > 50) limit = 50;

    let query = {
      organizationId: req.orgId,
    };

    if (searchText) {
      searchText = escapeRegex(searchText);

      query.$or = [
        { userEmail: { $regex: searchText, $options: "i" } },
        { action: { $regex: searchText, $options: "i" } },
        { details: { $regex: searchText, $options: "i" } },
      ];
    }

    if (status) {
      query.status = status;
    }

    if (action) {
      query.action = action;
    }

    const totalLogs = await AuditLog.countDocuments(query);

    const result = await AuditLog.find(query)
      .sort({ createdAt: -1 })
      .skip(limit * (page - 1))
      .limit(limit);

    res.json({
      data: result,
      total: totalLogs,
      page: page,
      totalPages: Math.ceil(totalLogs / limit) || 1,
    });
  } catch (e) {
    res.status(500).json({
      message: "Failed to load audit logs.",
    });
  }
});
module.exports = router;