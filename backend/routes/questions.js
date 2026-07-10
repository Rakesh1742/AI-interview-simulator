const express = require("express");
const router = express.Router();
const QUESTION_BANK = require("../utils/questionBank");
const { createSession } = require("../utils/store");
const { v4: uuidv4 } = require("uuid");

// GET /api/roles -> list available roles
router.get("/roles", (req, res) => {
  res.json({ roles: Object.keys(QUESTION_BANK) });
});

// POST /api/start  { role } -> creates a session, returns sessionId + first question
router.post("/start", (req, res) => {
  const { role } = req.body;
  const normalizedRole = (role || "").toLowerCase().trim();

  if (!QUESTION_BANK[normalizedRole]) {
    return res.status(400).json({
      error: `Invalid role. Choose one of: ${Object.keys(QUESTION_BANK).join(", ")}`
    });
  }

  const sessionId = uuidv4();
  createSession(sessionId, normalizedRole);

  const questions = QUESTION_BANK[normalizedRole];

  res.json({
    sessionId,
    role: normalizedRole,
    totalQuestions: questions.length,
    questionIndex: 0,
    question: questions[0]
  });
});

// GET /api/question/:role/:index -> get a specific question (used for navigation)
router.get("/question/:role/:index", (req, res) => {
  const role = (req.params.role || "").toLowerCase().trim();
  const index = parseInt(req.params.index, 10);

  const questions = QUESTION_BANK[role];
  if (!questions) {
    return res.status(400).json({ error: "Invalid role." });
  }
  if (Number.isNaN(index) || index < 0 || index >= questions.length) {
    return res.json({ done: true, message: "No more questions." });
  }

  res.json({
    questionIndex: index,
    totalQuestions: questions.length,
    question: questions[index]
  });
});

module.exports = router;
