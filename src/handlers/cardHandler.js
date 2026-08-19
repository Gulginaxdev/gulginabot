const { getSession, setStep, updateData, resetSession } = require('../services/sessionService');
const { incrementUserCards } = require('../services/userService');
const { recordCardGenerated } = require('../services/statisticsService');
const { getSuggestions } = require('../services/greetingService');
const { generateCard } = require('../generators/cardGenerator');
const { getEventById, getStyleById, STEPS } = require('../utils/constants');
const {
  eventKeyboard,
  styleKeyboard,
  textChoiceKeyboard,
  confirmKeyboard,
  mainMenuKeyboard
} = require('../keyboards');

// "🎨 Kartochka yaratish" button on the main menu
async function startCreation(ctx) {
  setStep(ctx.from.id, STEPS.CHOOSING_EVENT);
  await ctx.editMessageText('Qaysi tadbir uchun kartochka kerak? 🎉', eventKeyboard());
}

async function onEventChosen(ctx) {
  const eventId = ctx.match[1];
  const event = getEventById(eventId);
  if (!event) return ctx.answerCbQuery('Noto\'g\'ri tanlov');

  updateData(ctx.from.id, { eventId });
  setStep(ctx.from.id, STEPS.CHOOSING_STYLE);
  await ctx.editMessageText(`Tadbir: ${event.label}\n\nEndi dizayn stilini tanlang 🎨`, styleKeyboard());
}

async function onStyleChosen(ctx) {
  const styleId = ctx.match[1];
  const style = getStyleById(styleId);
  if (!style) return ctx.answerCbQuery('Noto\'g\'ri tanlov');

  const session = updateData(ctx.from.id, { styleId });
  setStep(ctx.from.id, STEPS.ENTERING_TEXT);

  const suggestions = getSuggestions(session.data.eventId);
  await ctx.editMessageText(
    `Stil: ${style.label}\n\nTabrik matnini tanlang yoki o'zingiz yozing ✍️`,
    textChoiceKeyboard(suggestions)
  );
}

async function onGreetingChosen(ctx) {
  const choice = ctx.match[1];
  const session = getSession(ctx.from.id);

  if (choice === 'custom') {
    setStep(ctx.from.id, STEPS.ENTERING_TEXT);
    updateData(ctx.from.id, { awaitingCustomText: true });
    await ctx.editMessageText("Tabrik matnini yozib yuboring (bir necha gap bo'lishi mumkin):");
    return;
  }

  const suggestions = getSuggestions(session.data.eventId);
  const message = suggestions[Number(choice)] || '';
  updateData(ctx.from.id, { message, awaitingCustomText: false });
  setStep(ctx.from.id, STEPS.ENTERING_NAME);
  await ctx.editMessageText("Kimga bag'ishlaymiz? Ism(lar)ni yozib yuboring:");
}

// Handles free-text messages: either a custom greeting or the recipient name
async function onTextMessage(ctx) {
  const session = getSession(ctx.from.id);
  const text = ctx.message.text?.trim();
  if (!text) return;

  if (session.step === STEPS.ENTERING_TEXT && session.data.awaitingCustomText) {
    updateData(ctx.from.id, { message: text, awaitingCustomText: false });
    setStep(ctx.from.id, STEPS.ENTERING_NAME);
    await ctx.reply("Kimga bag'ishlaymiz? Ism(lar)ni yozib yuboring:");
    return;
  }

  if (session.step === STEPS.ENTERING_NAME) {
    updateData(ctx.from.id, { name: text });
    setStep(ctx.from.id, STEPS.CONFIRMING);
    const { eventId, styleId, message } = getSession(ctx.from.id).data;
    await ctx.reply(
      `Tayyor! Tekshirib ko'ring:\n\n` +
        `🎉 Tadbir: ${getEventById(eventId)?.label}\n` +
        `🎨 Stil: ${getStyleById(styleId)?.label}\n` +
        `👤 Ism: ${text}\n` +
        `💬 Matn: ${message}\n\n` +
        `Kartochkani yaratamizmi?`,
      confirmKeyboard()
    );
    return;
  }

  // Not in a text-collecting step — nudge toward the menu instead of ignoring silently
  await ctx.reply("Boshlash uchun /start ni bosing 🙂");
}

async function onConfirmGenerate(ctx) {
  const session = getSession(ctx.from.id);
  const { eventId, styleId, name, message } = session.data;

  if (!eventId || !styleId || !name) {
    return ctx.answerCbQuery('Ma\'lumotlar to\'liq emas, qaytadan boshlang.');
  }

  await ctx.editMessageText('⏳ Kartochka tayyorlanmoqda...');

  try {
    const filePath = await generateCard({
      eventId,
      styleId,
      name,
      message,
      userId: ctx.from.id
    });

    await ctx.replyWithPhoto({ source: filePath });

    incrementUserCards(ctx.from.id);
    recordCardGenerated(eventId, styleId);

    await ctx.reply('Yana kartochka yaratmoqchimisiz?', mainMenuKeyboard());
  } catch (err) {
    console.error('Card generation failed:', err);
    await ctx.reply('❌ Xatolik yuz berdi, birozdan so\'ng qayta urinib ko\'ring.');
  }

  resetSession(ctx.from.id);
}

async function onRestart(ctx) {
  resetSession(ctx.from.id);
  await ctx.editMessageText("Bosh menyu 👇", mainMenuKeyboard());
}

async function onBackToEvent(ctx) {
  setStep(ctx.from.id, STEPS.CHOOSING_EVENT);
  await ctx.editMessageText('Qaysi tadbir uchun kartochka kerak? 🎉', eventKeyboard());
}

async function onBackToStyle(ctx) {
  const session = getSession(ctx.from.id);
  setStep(ctx.from.id, STEPS.CHOOSING_STYLE);
  const event = getEventById(session.data.eventId);
  await ctx.editMessageText(`Tadbir: ${event?.label}\n\nDizayn stilini tanlang 🎨`, styleKeyboard());
}

module.exports = {
  startCreation,
  onEventChosen,
  onStyleChosen,
  onGreetingChosen,
  onTextMessage,
  onConfirmGenerate,
  onRestart,
  onBackToEvent,
  onBackToStyle
};
