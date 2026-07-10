const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");
const { generateText, provider } = require("../utils/claudeClient");
const { addEntry, getSession } = require("../utils/store");

const PROMPT_PATH = path.join(__dirname, "..", "..", "prompts", "analyze_answer_prompt.txt");
const PROMPT_TEMPLATE = fs.readFileSync(PROMPT_PATH, "utf-8");

function buildPrompt(role, question, answer) {
  return PROMPT_TEMPLATE.replace("{{ROLE}}", role)
    .replace("{{QUESTION}}", question)
    .replace("{{ANSWER}}", answer);
}

function safeParseJSON(text) {
  const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
  return JSON.parse(cleaned);
}

function buildMockFeedback(role, question, answer) {
  const answerLength = answer.trim().length;
  const strengthKeywords = ["because", "example", "structure", "impact", "tradeoff", "metric", "user"];
  const matched = strengthKeywords.filter((keyword) => answer.toLowerCase().includes(keyword));
  const score = Math.min(10, Math.max(4, 5 + Math.min(3, Math.floor(answerLength / 90)) + (matched.length > 1 ? 1 : 0)));

  return {
    score,
    technical_accuracy: `Your response shows a solid ${role} perspective with a clear framing of the problem.`,
    clarity: "The explanation is understandable and well-structured, with manageable detail for an interviewer.",
    completeness: "You cover the main idea and include enough context to sound prepared, though a few sharp examples would make it even stronger.",
    strengths: matched.length ? [
      `You used ${matched.slice(0, 2).join(" and ")} in a way that strengthens the answer.`,
      "The response is organized around a coherent point of view."
    ] : ["The response is organized around a coherent point of view.", "You communicate your idea clearly and with confidence."],
    weaknesses: [
      "A stronger answer would include one concrete example or metric.",
      "Adding a brief tradeoff discussion would make the explanation more interview-ready."
    ],
    improved_answer: `A more polished version would begin with the core point, then connect it to a concrete example from ${question.slice(0, 40)}... and close with a clear takeaway.`
  };
}

router.post("/analyze", async (req, res) => {
  try {
    const { sessionId, role, question, answer, questionIndex } = req.body;

    if (!role || !question || !answer) {
      return res.status(400).json({ error: "role, question, and answer are required." });
    }

    if (!process.env.GEMINI_API_KEY && !process.env.GOOGLE_API_KEY && !process.env.ANTHROPIC_API_KEY) {
      const feedback = buildMockFeedback(role, question, answer);
      if (sessionId && getSession(sessionId)) {
        addEntry(sessionId, { questionIndex: questionIndex ?? null, question, answer, feedback });
      }
      return res.json({ feedback, mode: "mock" });
    }

    const prompt = buildPrompt(role, question, answer);

    let feedback;
    try {
      const rawText = await generateText(prompt);
      feedback = safeParseJSON(rawText);
    } catch (err) {
      console.error("Failed to generate AI feedback, falling back to mock:", err);
      feedback = buildMockFeedback(role, question, answer);
    }

    if (sessionId && getSession(sessionId)) {
      addEntry(sessionId, {
        questionIndex: questionIndex ?? null,
        question,
        answer,
        feedback
      });
    }

    res.json({ feedback, mode: provider });
  } catch (err) {
    console.error("Error in /analyze:", err);
    res.status(500).json({ error: "Internal server error while analyzing answer." });
  }
});

module.exports = router;
