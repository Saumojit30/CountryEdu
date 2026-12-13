const express = require("express");
const Session = require("../models/Session");
const auth = require("../middleware/auth");
const { addLog } = require("../utils/log");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    let query = {
      organizationId: req.orgId,
    };

    if (req.query.scope !== "org" || req.user.role !== "admin") {
      query.userId = req.user._id;
    }

    const data = await Session.find(query)
      .populate("userId", "name email role")
      .select("-refreshTokenHash")
      .sort({
        lastActiveAt: -1,
      })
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
          item._id.toString() === req.sessionId.toString(),
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load sessions",
    });
  }
});

router.delete("/revoke-all", auth, async (req, res) => {
  await Session.updateMany(
    {
      userId: req.user._id,
      organizationId: req.orgId,
    },
    {
      isRevoked: true,
    }
  );

  await addLog(
    req,
    "REVOKE_ALL",
    "Sessions",
    "Logged out all devices"
  );

  res.json({
    message: "All sessions revoked",
  });
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const data = await Session.findById(req.params.id);

    if (!data) {
      return res.status(404).json({
        message: "Session not found",
      });
    }

    if (
      data.organizationId.toString() !==
      req.orgId.toString()
    ) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    if (
      data.userId.toString() !==
        req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Not allowed",
      });
    }

    data.isRevoked = true;
    await data.save();

    await addLog(
      req,
      "REVOKE_SESSION",
      "Sessions",
      "Revoked session"
    );

    res.json({
      message: "Session revoked",
    });
  } catch (error) {
    res.status(500).json({
      message: "Error revoking session",
    });
  }
});
module.exports = router;