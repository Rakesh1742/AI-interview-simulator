const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");
const { generateText, provider } = require("../utils/claudeClient");
const { getSession } = require("../utils/store");

const PROMPT_PATH = path.join(__dirname, "..", "..", "prompts", "summary_report_prompt.txt");
const PROMPT_TEMPLATE = fs.readFileSync(PROMPT_PATH, "utf-8");
const OUTPUT_DIR = path.join(__dirname, "..", "..", "output");

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

function safeParseJSON(text) {
  const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
  return JSON.parse(cleaned);
}

function buildTranscript(entries) {
  return entries
    .map(
      (entry, index) =>
        `Q${index + 1}: ${entry.question}\nAnswer: ${entry.answer}\nScore: ${entry.feedback?.score ?? "N/A"}\nWeaknesses: ${(
          entry.feedback?.weaknesses || []
        ).join("; ")}\n`
    )
    .join("\n---\n");
}

function buildMockSummary(role, entries) {
  const averageScore = Math.round((entries.reduce((sum, entry) => sum + (entry.feedback?.score || 6), 0) / entries.length) * 10) / 10;
  return {
    overall_score: averageScore,
    summary: `${capitalize(role)} interview practice is trending in a strong direction. Your answers show clear intent and a solid grasp of core concepts.`,
    recommendation: "Keep practicing with concrete examples and tradeoffs to sharpen your delivery under pressure.",
    top_strengths: ["Clear structure", "Good pacing", "Confident framing"],
    top_areas_to_improve: ["Add a concrete example", "Discuss tradeoffs", "Close with a stronger takeaway"]
  };
}

function capitalize(value) {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}

router.post("/report", async (req, res) => {
  try {
    const { sessionId } = req.body;
    const session = getSession(sessionId);

    if (!session) {
      return res.status(404).json({ error: "Session not found." });
    }
    if (!session.entries.length) {
      return res.status(400).json({ error: "No answers recorded for this session yet." });
    }

    let summary;
    if (!process.env.GEMINI_API_KEY && !process.env.GOOGLE_API_KEY && !process.env.ANTHROPIC_API_KEY) {
      summary = buildMockSummary(session.role, session.entries);
    } else {
      const transcript = buildTranscript(session.entries);
      const prompt = PROMPT_TEMPLATE.replace("{{ROLE}}", session.role).replace("{{TRANSCRIPT}}", transcript);

      try {
        const rawText = await generateText(prompt);
        summary = safeParseJSON(rawText);
      } catch (err) {
        console.error("Failed to generate AI summary, falling back to mock:", err);
        summary = buildMockSummary(session.role, session.entries);
      }
    }

    const report = {
      sessionId,
      role: session.role,
      createdAt: session.createdAt,
      completedAt: new Date().toISOString(),
      entries: session.entries,
      summary
    };

    const filePath = path.join(OUTPUT_DIR, `report_${sessionId}.json`);
    fs.writeFileSync(filePath, JSON.stringify(report, null, 2), "utf-8");

    res.json(report);
  } catch (err) {
    console.error("Error in /report:", err);
    res.status(500).json({ error: "Internal server error while generating report." });
  }
});

router.get("/report/:sessionId", (req, res) => {
  const filePath = path.join(OUTPUT_DIR, `report_${req.params.sessionId}.json`);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "Report not found." });
  }
  const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  res.json(data);
});

module.exports = router;
