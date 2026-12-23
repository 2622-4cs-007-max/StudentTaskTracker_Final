// app.js: middleware + routes. Does NOT start listening.
const express = require("express");
const cors = require("cors");

const itemsRouter = require("./routes/items");

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "*" }));
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

// Task CRUD routes
app.use("/api/items", itemsRouter);

// Anything else: a clean JSON 404
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Last safety net: any error nobody caught becomes a JSON 500
app.use((err, req, res, next) => {
  console.error(err);

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Body is not valid JSON"
    });
  }

  res.status(500).json({
    message: "Server error"
  });
});

module.exports = app;
