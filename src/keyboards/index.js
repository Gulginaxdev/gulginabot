const { Markup } = require('telegraf');
const { EVENTS, STYLES } = require('../utils/constants');

function eventKeyboard() {
  const rows = [];
  for (let i = 0; i < EVENTS.length; i += 2) {
    rows.push(
      EVENTS.slice(i, i + 2).map((e) => Markup.button.callback(e.label, `event:${e.id}`))
    );
  }
  return Markup.inlineKeyboard(rows);
}

function styleKeyboard() {
  const rows = [];
  for (let i = 0; i < STYLES.length; i += 2) {
    rows.push(
      STYLES.slice(i, i + 2).map((s) => Markup.button.callback(s.label, `style:${s.id}`))
    );
  }
  rows.push([Markup.button.callback('⬅️ Orqaga', 'back:event')]);
  return Markup.inlineKeyboard(rows);
}

function textChoiceKeyboard(suggestions) {
  const rows = suggestions.map((_, i) => [
    Markup.button.callback(`📝 Tayyor matn ${i + 1}`, `greeting:${i}`)
  ]);
  rows.push([Markup.button.callback('✏️ O\'zim yozaman', 'greeting:custom')]);
  rows.push([Markup.button.callback('⬅️ Orqaga', 'back:style')]);
  return Markup.inlineKeyboard(rows);
}

function confirmKeyboard() {
  return Markup.inlineKeyboard([
    [Markup.button.callback('✅ Kartochka yaratish', 'confirm:generate')],
    [Markup.button.callback('🔄 Boshidan boshlash', 'confirm:restart')]
  ]);
}

function mainMenuKeyboard() {
  return Markup.inlineKeyboard([
    [Markup.button.callback('🎨 Kartochka yaratish', 'main:create')]
  ]);
}

module.exports = {
  eventKeyboard,
  styleKeyboard,
  textChoiceKeyboard,
  confirmKeyboard,
  mainMenuKeyboard
};
