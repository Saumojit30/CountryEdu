
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Session = require("../models/Session");
const { addLog, sendAlert } = require("../utils/log");

async function auth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Please login first",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const session = await Session.findOne({
      _id: decoded.sessionId,
      userId: decoded.userId,
      isRevoked: false,
    });

    if (!session) {
      return res.status(401).json({
        message: "Session expired, please login again",
      });
    }

    if (session.expiresAt < new Date()) {
      return res.status(401).json({
        message: "Session expired, please login again",
      });
    }

    const user = await User.findById(
      decoded.userId
    ).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    req.user = user;
    req.orgId = user.organizationId;
    req.sessionId = session._id;

    session.lastActiveAt = new Date();
    await session.save();

    const orgId =
      req.body.organizationId ||
      req.query.organizationId ||
      req.headers["x-organization-id"];

    if (
      orgId &&
      orgId.toString() !==
        user.organizationId.toString()
    ) {
      await addLog(
        req,
        "CROSS_TENANT_ATTEMPT",
        req.originalUrl,
        "Wrong organization access",
        "DENIED"
      );

      sendAlert(
        req,
        "Security Alert",
        user.email +
          " tried another organization",
        "danger"
      );

      return res.status(403).json({
        message:
          "Access denied! Different organization.",
      });
    }

    next();
  } catch (err) {
    return res.status(401).json({
      message: "Invalid token",
    });
  }
}

module.exports = auth;