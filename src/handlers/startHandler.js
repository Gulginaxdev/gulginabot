const { registerUser } = require('../services/userService');
const { resetSession } = require('../services/sessionService');
const { mainMenuKeyboard } = require('../keyboards');

async function startHandler(ctx) {
  registerUser(ctx.from);
  resetSession(ctx.from.id);

  const name = ctx.from.first_name ? `, ${ctx.from.first_name}` : '';
  await ctx.reply(
    `🎉 Assalomu alaykum${name}!\n\n` +
      "Men tabrik kartochkalari yarataman — tug'ilgan kun, to'y, bayramlar va boshqa his-tuyg'ular uchun.\n\n" +
      '9 xil tadbir turi va 7 xil dizayn stili mavjud. Boshlash uchun tugmani bosing 👇',
    mainMenuKeyboard()
  );
}

async function aboutHandler(ctx) {
  await ctx.reply(
    "ℹ️ Gulgina's Bot — chiroyli tabrik kartochkalarini avtomatik yaratadi.\n" +
      '/start — bosh menyu\n' +
      '/cancel — joriy jarayonni bekor qilish\n' +
      '/admin — statistika (faqat admin uchun)'
  );
}

module.exports = { startHandler, aboutHandler };
