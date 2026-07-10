const API_BASE = "";

const state = {
  sessionId: null,
  role: null,
  questionIndex: 0,
  totalQuestions: 0,
  currentQuestion: "",
  entries: [],
  isDarkMode: true,
  isRecording: false,
  recognizer: null
};

const screens = {
  role: document.getElementById("screen-role"),
  interview: document.getElementById("screen-interview"),
  report: document.getElementById("screen-report")
};

const DOM = {
  sessionStatus: document.getElementById("sessionStatus"),
  toast: document.getElementById("toast"),
  themeToggle: document.getElementById("themeToggle"),
  roomRole: document.getElementById("roomRole"),
  progressFill: document.getElementById("progressFill"),
  progressLabel: document.getElementById("progressLabel"),
  questionText: document.getElementById("questionText"),
  answerText: document.getElementById("answerText"),
  micBtn: document.getElementById("micBtn"),
  micBtnLabel: document.getElementById("micBtnLabel"),
  micStatus: document.getElementById("micStatus"),
  submitAnswerBtn: document.getElementById("submitAnswerBtn"),
  skipBtn: document.getElementById("skipBtn"),
  replayQuestionBtn: document.getElementById("replayQuestionBtn"),
  feedbackCard: document.getElementById("feedbackCard"),
  scorePill: document.getElementById("scorePill"),
  fbAccuracy: document.getElementById("fbAccuracy"),
  fbClarity: document.getElementById("fbClarity"),
  fbCompleteness: document.getElementById("fbCompleteness"),
  fbStrengths: document.getElementById("fbStrengths"),
  fbWeaknesses: document.getElementById("fbWeaknesses"),
  fbImproved: document.getElementById("fbImproved"),
  nextQuestionBtn: document.getElementById("nextQuestionBtn"),
  overallScore: document.getElementById("overallScore"),
  reportSummaryText: document.getElementById("reportSummaryText"),
  reportRecommendation: document.getElementById("reportRecommendation"),
  reportStrengths: document.getElementById("reportStrengths"),
  reportWeaknesses: document.getElementById("reportWeaknesses"),
  transcriptList: document.getElementById("transcriptList"),
  restartBtn: document.getElementById("restartBtn")
};

function getSpeechRecognitionImpl() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || window.mozSpeechRecognition || window.msSpeechRecognition;
}

function init() {
  const savedTheme = localStorage.getItem("mockroom-theme");
  state.isDarkMode = savedTheme ? savedTheme === "dark" : true;
  applyTheme();
  bindEvents();
  updateVoiceSupportNote();
  showScreen("role");
}

function bindEvents() {
  document.querySelectorAll(".role-card").forEach((card) => {
    card.addEventListener("click", () => startSession(card.dataset.role));
  });

  DOM.themeToggle.addEventListener("click", toggleTheme);
  DOM.micBtn.addEventListener("click", toggleRecording);
  DOM.submitAnswerBtn.addEventListener("click", submitCurrentAnswer);
  DOM.skipBtn.addEventListener("click", () => advanceQuestion());
  DOM.nextQuestionBtn.addEventListener("click", () => advanceQuestion());
  DOM.replayQuestionBtn.addEventListener("click", () => speak(state.currentQuestion));
  DOM.restartBtn.addEventListener("click", restartSession);
  DOM.answerText.addEventListener("input", () => {
    const length = DOM.answerText.value.trim().length;
    if (length > 0 && length < 18) {
      DOM.micStatus.textContent = "A longer answer will produce richer feedback.";
    }
  });
}

function showScreen(name) {
  Object.values(screens).forEach((screen) => screen.classList.remove("active"));
  screens[name].classList.add("active");
}

function showToast(message, type = "info", ms = 3600) {
  DOM.toast.textContent = message;
  DOM.toast.className = `toast ${type}`;
  if (type === "info") {
    DOM.toast.classList.remove("success", "error");
  }
  if (message) {
    DOM.toast.classList.remove("hidden");
  }
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => DOM.toast.classList.add("hidden"), ms);
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.isDarkMode ? "dark" : "light");
  const icon = state.isDarkMode ? "☀" : "☾";
  DOM.themeToggle.innerHTML = `<span aria-hidden="true">${icon}</span>`;
  DOM.themeToggle.setAttribute("aria-pressed", String(!state.isDarkMode));
}

function toggleTheme() {
  state.isDarkMode = !state.isDarkMode;
  localStorage.setItem("mockroom-theme", state.isDarkMode ? "dark" : "light");
  applyTheme();
  showToast(state.isDarkMode ? "Dark mode enabled" : "Light mode enabled", "success", 2200);
}

async function apiRequest(path, options = {}) {
  const res = await fetch(API_BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await res.json() : await res.text();
  if (!res.ok) {
    const message = typeof data === "object" && data && data.error ? data.error : "Request failed";
    throw new Error(message);
  }
  return data;
}

async function apiPost(path, body) {
  return apiRequest(path, { method: "POST", body: JSON.stringify(body) });
}

async function apiGet(path) {
  return apiRequest(path, { method: "GET" });
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.98;
  utterance.pitch = 1.0;
  utterance.lang = "en-US";
  window.speechSynthesis.speak(utterance);
}

function createRecognizer() {
  const SpeechRecognitionImpl = getSpeechRecognitionImpl();
  if (!SpeechRecognitionImpl) return null;
  const recognizer = new SpeechRecognitionImpl();
  recognizer.continuous = true;
  recognizer.interimResults = true;
  recognizer.lang = "en-US";

  let finalTranscript = "";

  recognizer.onstart = () => {
    state.isRecording = true;
    finalTranscript = DOM.answerText.value ? DOM.answerText.value + " " : "";
    DOM.micBtn.classList.add("recording");
    DOM.micBtn.setAttribute("aria-pressed", "true");
    DOM.micBtnLabel.textContent = "Stop speaking";
    DOM.micStatus.textContent = "Listening…";
  };

  recognizer.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript + " ";
      } else {
        interim += transcript;
      }
    }
    DOM.answerText.value = (finalTranscript + interim).trim();
  };

  recognizer.onerror = (event) => {
    const message = event.error === "not-allowed"
      ? "Microphone access was blocked. Allow mic access and try again."
      : `Mic error: ${event.error}`;
    DOM.micStatus.textContent = message;
    showToast(message, "error", 3200);
  };

  recognizer.onend = () => {
    state.isRecording = false;
    DOM.micBtn.classList.remove("recording");
    DOM.micBtn.setAttribute("aria-pressed", "false");
    DOM.micBtnLabel.textContent = "Start speaking";
    DOM.micStatus.textContent = DOM.answerText.value.trim() ? "Answer captured" : "Ready to listen";
  };

  return recognizer;
}

async function ensureMicrophoneAccess() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error("This browser does not expose microphone access.");
  }

  try {
    await navigator.mediaDevices.getUserMedia({ audio: true });
    return true;
  } catch (error) {
    throw new Error("Microphone permission was denied. Please allow mic access and try again.");
  }
}

async function toggleRecording() {
  const SpeechRecognitionImpl = getSpeechRecognitionImpl();
  if (!SpeechRecognitionImpl) {
    showToast("Speech recognition is not available in this browser. You can still type your answer.", "error");
    return;
  }

  if (!state.recognizer) {
    state.recognizer = createRecognizer();
  }

  if (state.isRecording) {
    state.recognizer.stop();
    return;
  }

  try {
    DOM.micStatus.textContent = "Requesting microphone access…";
    await ensureMicrophoneAccess();
    state.recognizer.start();
  } catch (error) {
    DOM.micStatus.textContent = error.message;
    showToast(error.message, "error", 3200);
  }
}

function capitalize(value) {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}

function showQuestionSkeleton() {
  DOM.questionText.classList.add("is-skeleton");
  DOM.questionText.innerHTML = [
    '<span class="skeleton-line skeleton-line-short"></span>',
    '<span class="skeleton-line"></span>',
    '<span class="skeleton-line skeleton-line-short"></span>'
  ].join("");
}

function hideQuestionSkeleton() {
  DOM.questionText.classList.remove("is-skeleton");
  DOM.questionText.textContent = state.currentQuestion;
}

async function startSession(role) {
  showQuestionSkeleton();
  DOM.feedbackCard.classList.add("hidden");
  DOM.submitAnswerBtn.disabled = true;
  try {
    const data = await apiPost("/api/start", { role });
    state.sessionId = data.sessionId;
    state.role = data.role;
    state.questionIndex = data.questionIndex;
    state.totalQuestions = data.totalQuestions;
    state.currentQuestion = data.question;
    state.entries = [];

    DOM.sessionStatus.textContent = `Session ${data.sessionId.slice(0, 8)} · ${data.role}`;
    DOM.roomRole.textContent = `Step 02 — ${capitalize(data.role)} track`;
    renderQuestion();
    showScreen("interview");
    showToast("Session ready. Start answering when you are prepared.", "success", 2600);
  } catch (error) {
    hideQuestionSkeleton();
    DOM.questionText.textContent = "We could not load that interview track yet.";
    showToast(`Could not start session: ${error.message}`, "error");
  } finally {
    DOM.submitAnswerBtn.disabled = false;
  }
}

function renderQuestion() {
  hideQuestionSkeleton();
  DOM.answerText.value = "";
  DOM.micStatus.textContent = "";
  DOM.feedbackCard.classList.add("hidden");

  const percent = state.totalQuestions ? (state.questionIndex / state.totalQuestions) * 100 : 0;
  DOM.progressFill.style.width = `${percent}%`;
  DOM.progressLabel.textContent = `Question ${state.questionIndex + 1} of ${state.totalQuestions}`;
  DOM.submitAnswerBtn.disabled = false;
  DOM.submitAnswerBtn.textContent = "Submit answer";
  speak(state.currentQuestion);
}

async function submitCurrentAnswer() {
  const answer = DOM.answerText.value.trim();
  if (!answer) {
    showToast("Please provide an answer before submitting.", "error");
    return;
  }
  if (answer.length < 12) {
    showToast("Try giving a fuller answer so the feedback is more helpful.", "error");
    return;
  }

  if (state.isRecording && state.recognizer) {
    state.recognizer.stop();
  }

  DOM.submitAnswerBtn.disabled = true;
  DOM.submitAnswerBtn.textContent = "Analyzing…";
  showToast("Generating feedback…", "info", 2200);

  try {
    const data = await apiPost("/api/analyze", {
      sessionId: state.sessionId,
      role: state.role,
      question: state.currentQuestion,
      answer,
      questionIndex: state.questionIndex
    });
    state.entries.push({ question: state.currentQuestion, answer, feedback: data.feedback });
    renderFeedback(data.feedback);
  } catch (error) {
    showToast(`Analysis failed: ${error.message}`, "error");
  } finally {
    DOM.submitAnswerBtn.disabled = false;
    DOM.submitAnswerBtn.textContent = "Submit answer";
  }
}

function renderFeedback(feedback) {
  DOM.scorePill.textContent = `${feedback.score}/10`;
  DOM.fbAccuracy.textContent = feedback.technical_accuracy;
  DOM.fbClarity.textContent = feedback.clarity;
  DOM.fbCompleteness.textContent = feedback.completeness;
  DOM.fbImproved.textContent = feedback.improved_answer;

  DOM.fbStrengths.innerHTML = (feedback.strengths || []).map((item) => `<li>${escapeHTML(item)}</li>`).join("");
  DOM.fbWeaknesses.innerHTML = (feedback.weaknesses || []).map((item) => `<li>${escapeHTML(item)}</li>`).join("");

  DOM.feedbackCard.classList.remove("hidden");
  DOM.feedbackCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
  showToast("Feedback ready. Review it and continue to the next question.", "success", 2200);
}

function escapeHTML(value) {
  const container = document.createElement("div");
  container.textContent = value;
  return container.innerHTML;
}

async function advanceQuestion() {
  const nextIndex = state.questionIndex + 1;
  if (nextIndex >= state.totalQuestions) {
    await finishInterview();
    return;
  }

  showQuestionSkeleton();
  try {
    const data = await apiGet(`/api/question/${encodeURIComponent(state.role)}/${nextIndex}`);
    if (data.done) {
      await finishInterview();
      return;
    }
    state.questionIndex = data.questionIndex;
    state.currentQuestion = data.question;
    renderQuestion();
  } catch (error) {
    hideQuestionSkeleton();
    DOM.questionText.textContent = "The next question is not available right now.";
    showToast(`Could not load next question: ${error.message}`, "error");
  }
}

async function finishInterview() {
  if (!state.entries.length) {
    showToast("Answer at least one question before finishing.", "error");
    return;
  }
  showToast("Generating your report…", "info", 2600);
  try {
    const report = await apiPost("/api/report", { sessionId: state.sessionId });
    renderReport(report);
    showScreen("report");
  } catch (error) {
    showToast(`Could not generate report: ${error.message}`, "error");
  }
}

function renderReport(report) {
  const summary = report.summary;
  DOM.overallScore.textContent = `${summary.overall_score}/10`;
  DOM.reportSummaryText.textContent = summary.summary;
  DOM.reportRecommendation.textContent = summary.recommendation;

  DOM.reportStrengths.innerHTML = (summary.top_strengths || []).map((item) => `<li>${escapeHTML(item)}</li>`).join("");
  DOM.reportWeaknesses.innerHTML = (summary.top_areas_to_improve || []).map((item) => `<li>${escapeHTML(item)}</li>`).join("");

  DOM.transcriptList.innerHTML = report.entries
    .map((entry, index) => `
      <div class="transcript-item">
        <p class="t-q">Q${index + 1}. ${escapeHTML(entry.question)}</p>
        <p class="t-a">${escapeHTML(entry.answer)}</p>
        <p class="t-score">Score: ${entry.feedback?.score ?? "N/A"}/10</p>
      </div>`
    )
    .join("");
}

function restartSession() {
  state.sessionId = null;
  state.role = null;
  state.questionIndex = 0;
  state.totalQuestions = 0;
  state.currentQuestion = "";
  state.entries = [];
  DOM.sessionStatus.textContent = "No session started";
  DOM.feedbackCard.classList.add("hidden");
  DOM.questionText.textContent = "Loading question…";
  showScreen("role");
}

function updateVoiceSupportNote() {
  const note = document.getElementById("voiceSupportNote");
  const hasSpeechToText = !!getSpeechRecognitionImpl();
  const hasTextToSpeech = "speechSynthesis" in window;

  if (hasSpeechToText && hasTextToSpeech) {
    note.textContent = "Voice input and audio questions are supported in this browser.";
  } else if (hasTextToSpeech && !hasSpeechToText) {
    note.textContent = "Audio questions are supported, but speech-to-text is not available here. Type your answers or try Chrome.";
  } else {
    note.textContent = "Voice features are limited in this browser. You can still type answers and continue the practice flow.";
  }
}

window.addEventListener("DOMContentLoaded", init);