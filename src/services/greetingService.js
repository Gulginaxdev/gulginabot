const path = require('path');
const { readJson } = require('../utils/helpers');

const GREETINGS_FILE = path.join(__dirname, '..', 'data', 'greetings.json');
const greetings = readJson(GREETINGS_FILE, {});

function getSuggestions(eventId) {
  return greetings[eventId] || [];
}

module.exports = { getSuggestions };
