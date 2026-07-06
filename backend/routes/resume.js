const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const authMiddleware = require("../middleware/auth");
const Analysis = require("../models/Analysis");
const { analyzeMatch } = require("../utils/matcher");

const router = express.Router();

// Store the uploaded PDF in memory (no need to save it to disk for this MVP)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF files are supported"));
    }
    cb(null, true);
  }
});

// @route   POST /api/resume/analyze
// @desc    Upload a resume PDF + job description, get a match analysis back
// @access  Private
router.post("/analyze", authMiddleware, upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a resume PDF file" });
    }

    const { jobDescription, jobTitle } = req.body;
    if (!jobDescription || jobDescription.trim().length < 20) {
      return res.status(400).json({ message: "Please paste a valid job description (min 20 characters)" });
    }

    const parsed = await pdfParse(req.file.buffer);
    const resumeText = parsed.text || "";

    if (resumeText.trim().length < 20) {
      return res.status(400).json({
        message: "Couldn't extract readable text from this PDF. Please upload a text-based (not scanned) resume."
      });
    }

    const result = analyzeMatch(resumeText, jobDescription);

    const analysis = await Analysis.create({
      userId: req.user.id,
      resumeFileName: req.file.originalname,
      jobTitle: jobTitle || "Untitled Job",
      jobDescription,
      matchScore: result.matchScore,
      matchedSkills: result.matchedSkills,
      missingSkills: result.missingSkills,
      suggestions: result.suggestions
    });

    res.status(201).json({
      analysis: {
        id: analysis.id,
        resumeFileName: analysis.resumeFileName,
        jobTitle: analysis.jobTitle,
        matchScore: analysis.matchScore,
        matchedSkills: analysis.matchedSkills,
        missingSkills: analysis.missingSkills,
        suggestions: analysis.suggestions,
        resumeSkills: result.resumeSkills,
        createdAt: analysis.createdAt
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || "Server error during resume analysis" });
  }
});

// @route   GET /api/resume/history
// @desc    Get all past analyses for the logged-in user
// @access  Private
router.get("/history", authMiddleware, async (req, res) => {
  try {
    const analyses = await Analysis.findAll({
      where: { userId: req.user.id },
      order: [["createdAt", "DESC"]],
      attributes: { exclude: ["jobDescription"] }
    });
    res.json({ analyses });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error fetching history" });
  }
});

// @route   DELETE /api/resume/history/:id
// @access  Private
router.delete("/history/:id", authMiddleware, async (req, res) => {
  try {
    const deletedCount = await Analysis.destroy({
      where: { id: req.params.id, userId: req.user.id }
    });
    if (!deletedCount) {
      return res.status(404).json({ message: "Analysis not found" });
    }
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error deleting analysis" });
  }
});

module.exports = router;
