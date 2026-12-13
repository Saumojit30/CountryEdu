const express = require("express");
const Session = require("../models/Session");
const checkAuth = require("../middleware/auth");
const { saveAudit } = require("../utils/audit");

const router = express.Router();

router.get("/", checkAuth, async (req, res) => {
  try {
    let query = {
      organizationId: req.orgId,
    };

    if (
      req.query.scope !== "org" ||
      req.user.role !== "admin"
    ) {
      query.userId = req.user._id;
    }

    const data = await Session.find(query)
      .populate("userId", "name email role")
      .select("-refreshTokenHash")
      .sort({ lastActiveAt: -1 })
      .limit(30);

    const result = data.map((item) => {
      return {
        _id: item._id,
        user: item.userId,
        userAgent: item.userAgent,
        ipAddress: item.ipAddress,
        isRevoked: item.isRevoked,
        lastActiveAt: item.lastActiveAt,
        expiresAt: item.expiresAt,
        isCurrent:
          String(item._id) === String(req.sessionId),
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({
      message: "Could not load sessions.",
    });
  }
});

router.delete(
  "/revoke-all",
  checkAuth,
  async (req, res) => {
    try {
      await Session.updateMany(
        {
          userId: req.user._id,
          organizationId: req.orgId,
        },
        {
          isRevoked: true,
        }
      );

      await saveAudit(
        req,
        "REVOKE_ALL_SESSIONS",
        "Sessions",
        "Revoked all active sessions"
      );

      res.json({
        message: "All sessions have been revoked.",
      });
    } catch (error) {
      res.status(500).json({
        message: "Could not revoke all sessions.",
      });
    }
  }
);

router.delete("/:id", checkAuth, async (req, res) => {
  try {
    const data = await Session.findById(req.params.id);

    if (!data) {
      return res.status(404).json({
        message: "Session not found.",
      });
    }

    if (
      String(data.organizationId) !==
      String(req.orgId)
    ) {
      await saveAudit(
        req,
        "CROSS_TENANT_ATTEMPT",
        "Session:" + req.params.id,
        "Cross-org session revoke",
        "DENIED"
      );
      return res.status(403).json({
        message:
          "Access denied! Session belongs to another organization.",
      });
    }
    if (
      String(data.userId) !==
        String(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message:
          "You can only revoke your own sessions.",
      });
    }

    data.isRevoked = true;
    await data.save();

    await saveAudit(
      req,
      "REVOKE_SESSION",
      "Sessions",
      "Revoked session " + data._id
    );
    res.json({
      message: "Session revoked successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not revoke session.",
    });
  }
});
module.exports = router;