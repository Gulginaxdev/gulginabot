const path = require('path');
const { readJson, writeJson } = require('../utils/helpers');

const USERS_FILE = path.join(__dirname, '..', 'data', 'users.json');

function loadUsers() {
  return readJson(USERS_FILE, {});
}

function registerUser(ctxUser) {
  const users = loadUsers();
  const id = String(ctxUser.id);
  if (!users[id]) {
    users[id] = {
      id,
      firstName: ctxUser.first_name || '',
      username: ctxUser.username || '',
      joinedAt: new Date().toISOString(),
      cardsGenerated: 0
    };
    writeJson(USERS_FILE, users);
  }
  return users[id];
}

function incrementUserCards(userId) {
  const users = loadUsers();
  const id = String(userId);
  if (users[id]) {
    users[id].cardsGenerated = (users[id].cardsGenerated || 0) + 1;
    writeJson(USERS_FILE, users);
  }
}

function getUserCount() {
  return Object.keys(loadUsers()).length;
}

module.exports = { loadUsers, registerUser, incrementUserCards, getUserCount };
