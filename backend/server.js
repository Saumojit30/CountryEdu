require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");
const helmet = require("helmet");
const jwt = require("jsonwebtoken");

const { Server } = require("socket.io");

const connectDB = require("./config/db");

const Session = require("./models/Session");
const User = require("./models/User");

const {
  cleanInput,
  apiLimit,
} = require("./middleware/limit");

const authRoutes = require("./routes/auth");
const employeeRoutes = require("./routes/employees");
const projectRoutes = require("./routes/projects");
const financeRoutes = require("./routes/finance");
const documentRoutes = require("./routes/documents");
const sessionRoutes = require("./routes/sessions");
const auditRoutes = require("./routes/audit");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin:
      process.env.CLIENT_URL ||
      "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

app.set("io", io);

io.use(async (socket, next) => {
  try {
    let token =
      socket.handshake.auth &&
      socket.handshake.auth.token;

    if (!token) {
      return next(
        new Error("No token")
      );
    }

    let data = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    let session =
      await Session.findOne({
        _id: data.sessionId,
        isRevoked: false,
      });

    if (!session) {
      return next(
        new Error("Session revoked")
      );
    }

    let user =
      await User.findById(
        data.userId
      ).select("-password");

    if (!user) {
      return next(
        new Error("User not found")
      );
    }
    socket.user = user;

    next();
  } catch (err) {
    next(
      new Error("Invalid token")
    );
  }
});

io.on("connection", (socket) => {
  let room =
    "org_" +
    socket.user.organizationId;

  socket.join(room);
});

app.use(helmet());

app.use(
  cors({
    origin:
      process.env.CLIENT_URL ||
      "http://localhost:5173",
    credentials: true,
  })
);

app.use(
  express.json({
    limit: "100kb",
  })
);

app.use(cleanInput);

app.use("/api", apiLimit);

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
  });
});

app.use("/api/auth", authRoutes);
app.use(
  "/api/employees",
  employeeRoutes
);

app.use(
  "/api/projects",
  projectRoutes
);

app.use(
  "/api/finance",
  financeRoutes
);

app.use(
  "/api/documents",
  documentRoutes
);

app.use(
  "/api/sessions",
  sessionRoutes
);

app.use("/api/audit", auditRoutes);

app.use(
  (err, req, res, next) => {
    res.status(400).json({
      message:
        err.message || "Error",
    });
  }
);

const PORT =
  process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(
      "Server running on",
      PORT
    );
  });
});