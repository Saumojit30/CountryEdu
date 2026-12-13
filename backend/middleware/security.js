const rateLimit = require("express-rate-limit");

function checkInput(data) {
  if (!data || typeof data !== "object") {
    return;
  }

  for (let key in data) {
    if (
      key.startsWith("$") ||
      key.includes(".")
    ) {
      delete data[key];
    }

    if (typeof data[key] === "object") {
      checkInput(data[key]);
    }
  }
}

function cleanInput(req, res, next) {
  checkInput(req.body);
  checkInput(req.query);
  checkInput(req.params);

  next();
}

const apiLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: {
    message: "Too many requests",
  },
});

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    message: "Too many login attempts",
  },
});

module.exports = {
  cleanInput,
  apiLimit,
  loginLimit,
};