const { STEPS } = require('../utils/constants');

// Simple in-memory session store: userId -> session object.
// Fine for a single-process bot; if you ever run multiple instances
// behind a load balancer, swap this for Redis.
const sessions = new Map();

function getSession(userId) {
  if (!sessions.has(userId)) {
    sessions.set(userId, { step: STEPS.IDLE, data: {} });
  }
  return sessions.get(userId);
}

function setStep(userId, step) {
  const s = getSession(userId);
  s.step = step;
  return s;
}

function updateData(userId, patch) {
  const s = getSession(userId);
  s.data = { ...s.data, ...patch };
  return s;
}

function resetSession(userId) {
  sessions.set(userId, { step: STEPS.IDLE, data: {} });
}

module.exports = { getSession, setStep, updateData, resetSession };
