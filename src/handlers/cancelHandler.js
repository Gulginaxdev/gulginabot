const { resetSession } = require('../services/sessionService');
const { mainMenuKeyboard } = require('../keyboards');

async function cancelHandler(ctx) {
  resetSession(ctx.from.id);
  await ctx.reply('❌ Jarayon bekor qilindi. Qaytadan boshlash uchun:', mainMenuKeyboard());
}

module.exports = { cancelHandler };
