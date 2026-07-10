const Anthropic = require("@anthropic-ai/sdk");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const PROVIDER = GEMINI_API_KEY ? "gemini" : ANTHROPIC_API_KEY ? "anthropic" : "mock";

if (PROVIDER === "mock") {
  console.warn(
    "[WARN] No AI provider key is configured. Set GEMINI_API_KEY or ANTHROPIC_API_KEY in backend/.env before analyzing answers."
  );
}

const anthropic = ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: ANTHROPIC_API_KEY })
  : null;

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-1.5-flash";
const CLAUDE_MODEL = process.env.CLAUDE_MODEL || "claude-sonnet-4-6";
const MODEL = PROVIDER === "gemini" ? GEMINI_MODEL : CLAUDE_MODEL;

async function generateText(prompt) {
  if (PROVIDER === "gemini") {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }]
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini request failed: ${errorText}`);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text).join("") || "";

    if (!text) {
      throw new Error("Gemini returned no text content.");
    }

    return text;
  }

  if (PROVIDER === "anthropic" && anthropic) {
    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }]
    });

    return message.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n");
  }

  throw new Error("No AI provider configured.");
}

module.exports = { anthropic, MODEL, PROVIDER, provider: PROVIDER, generateText };
