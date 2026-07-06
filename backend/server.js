require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { connectDB } = require("./config/db");

// Import models so Sequelize knows about them before sync() runs
require("./models/User");
require("./models/Analysis");

const authRoutes = require("./routes/auth");
const resumeRoutes = require("./routes/resume");

const app = express();

// Middleware
// FRONTEND_URL should be set in production to your deployed frontend's URL
// (e.g. https://your-app.vercel.app). Falls back to allowing all origins
// locally, which is fine for development.
app.use(cors({ origin: process.env.FRONTEND_URL || "*" }));
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/resume", resumeRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "AI Resume Analyzer API is running" });
});

// Basic error handler (e.g. for multer file-type errors)
app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ message: err.message || "Something went wrong" });
  }
  next();
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
