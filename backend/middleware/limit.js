const rateLimit = require("express-rate-limit");

function checkData(data) {
  if (!data || typeof data !== "object") {
    return;
  }

  for (let key in data) {
    if (
      key.startsWith("$") ||
      key.includes(".")
    ) {
      delete data[key];
    } else if (
      typeof data[key] === "object"
    ) {
      checkData(data[key]);
    }
  }
}

function cleanInput(req, res, next) {
  checkData(req.body);
  checkData(req.query);
  checkData(req.params);

  next();
}

const apiLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: {
    message: "Too many requests, try later",
  },
});

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    message:
      "Too many login tries, wait 15 minutes",
  },
});

module.exports = {
  cleanInput,
  apiLimit,
  loginLimit,
};