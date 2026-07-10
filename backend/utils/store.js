/**
 * Very simple in-memory store for interview sessions and reports.
 * Good enough for a demo / local run. Swap for a real DB (Mongo/Postgres)
 * in production by replacing the functions below while keeping the same
 * interface used by the routes.
 */

const sessions = {}; // sessionId -> { role, createdAt, entries: [...] }

function createSession(sessionId, role) {
  sessions[sessionId] = {
    sessionId,
    role,
    createdAt: new Date().toISOString(),
    entries: [] // { question, answer, feedback }
  };
  return sessions[sessionId];
}

function getSession(sessionId) {
  return sessions[sessionId];
}

function addEntry(sessionId, entry) {
  if (!sessions[sessionId]) return null;
  sessions[sessionId].entries.push(entry);
  return sessions[sessionId];
}

function getAllSessions() {
  return Object.values(sessions);
}

module.exports = { createSession, getSession, addEntry, getAllSessions };
