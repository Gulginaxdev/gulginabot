const { getStats } = require('../services/statisticsService');
const { getUserCount } = require('../services/userService');
const { getEventById, getStyleById } = require('../utils/constants');

async function adminHandler(ctx) {
  const adminId = String(process.env.ADMIN_ID || '');
  if (String(ctx.from.id) !== adminId) {
    return ctx.reply("⛔️ Bu buyruq faqat admin uchun.");
  }

  const stats = getStats();
  const userCount = getUserCount();

  const eventLines = Object.entries(stats.byEvent || {})
    .sort((a, b) => b[1] - a[1])
    .map(([id, count]) => `  • ${getEventById(id)?.label || id}: ${count}`)
    .join('\n') || '  (hali ma\'lumot yo\'q)';

  const styleLines = Object.entries(stats.byStyle || {})
    .sort((a, b) => b[1] - a[1])
    .map(([id, count]) => `  • ${getStyleById(id)?.label || id}: ${count}`)
    .join('\n') || '  (hali ma\'lumot yo\'q)';

  await ctx.reply(
    `📊 Statistika\n\n` +
      `👥 Foydalanuvchilar: ${userCount}\n` +
      `🖼 Yaratilgan kartochkalar: ${stats.totalCards || 0}\n\n` +
      `Tadbirlar bo'yicha:\n${eventLines}\n\n` +
      `Stillar bo'yicha:\n${styleLines}`
  );
}

module.exports = { adminHandler };
