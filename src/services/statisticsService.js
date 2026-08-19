const path = require('path');
const { readJson, writeJson } = require('../utils/helpers');

const STATS_FILE = path.join(__dirname, '..', 'data', 'statistics.json');

function loadStats() {
  return readJson(STATS_FILE, { totalCards: 0, byEvent: {}, byStyle: {} });
}

function recordCardGenerated(eventId, styleId) {
  const stats = loadStats();
  stats.totalCards = (stats.totalCards || 0) + 1;
  stats.byEvent[eventId] = (stats.byEvent[eventId] || 0) + 1;
  stats.byStyle[styleId] = (stats.byStyle[styleId] || 0) + 1;
  writeJson(STATS_FILE, stats);
  return stats;
}

function getStats() {
  return loadStats();
}

module.exports = { recordCardGenerated, getStats };
