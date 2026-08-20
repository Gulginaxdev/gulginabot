require('dotenv').config();
const { Telegraf } = require('telegraf');
const express = require('express');

const { startHandler, aboutHandler } = require('./handlers/startHandler');
const { cancelHandler } = require('./handlers/cancelHandler');
const { adminHandler } = require('./handlers/adminHandler');
const {
  startCreation,
  onEventChosen,
  onStyleChosen,
  onGreetingChosen,
  onTextMessage,
  onConfirmGenerate,
  onRestart,
  onBackToEvent,
  onBackToStyle
} = require('./handlers/cardHandler');

const BOT_TOKEN = process.env.BOT_TOKEN;
const PORT = process.env.PORT || 3000;
const WEBHOOK_URL = process.env.WEBHOOK_URL;

if (!BOT_TOKEN) {
  console.error('❌ BOT_TOKEN topilmadi. .env faylini tekshiring (.env.example ga qarang).');
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);

// Safety net: a failure deep inside a library (e.g. Chromium/puppeteer
// crashing while rendering a card) can throw outside any try/catch we
// control and would otherwise kill the whole process — taking the bot
// offline for everyone until Render restarts it. Log and keep running
// instead of crashing.
process.on('unhandledRejection', (err) => {
  console.error('Unhandled promise rejection (bot keeps running):', err);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception (bot keeps running):', err);
});


// Commands
bot.start(startHandler);
bot.command('about', aboutHandler);
bot.command('cancel', cancelHandler);
bot.command('admin', adminHandler);

// Main menu
bot.action('main:create', startCreation);

// Card creation flow
bot.action(/^event:(.+)$/, onEventChosen);
bot.action(/^style:(.+)$/, onStyleChosen);
bot.action(/^greeting:(.+)$/, onGreetingChosen);
bot.action('confirm:generate', onConfirmGenerate);
bot.action('confirm:restart', onRestart);
bot.action('back:event', onBackToEvent);
bot.action('back:style', onBackToStyle);

// Free text (custom greeting / recipient name)
bot.on('text', onTextMessage);

// Always acknowledge callback queries so Telegram doesn't show a loading spinner
bot.use(async (ctx, next) => {
  await next();
  if (ctx.callbackQuery && !ctx.callbackQuery.answered) {
    try { await ctx.answerCbQuery(); } catch (_) { /* already answered */ }
  }
});

bot.catch((err, ctx) => {
  console.error(`Bot error for update ${ctx.updateType}:`, err);
});

// --- Express app: health-check endpoint keeps Render/Railway/Fly happy,
// and doubles as the webhook receiver when WEBHOOK_URL is set. ---
const app = express();
app.use(express.json());
app.get('/', (_req, res) => res.send("Gulgina's Bot is running ✅"));
app.get('/health', (_req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

async function main() {
  if (WEBHOOK_URL) {
    const webhookPath = `/webhook/${BOT_TOKEN}`;
    app.use(bot.webhookCallback(webhookPath));
    await bot.telegram.setWebhook(`${WEBHOOK_URL}${webhookPath}`);
    console.log(`🌐 Webhook rejimida ishga tushdi: ${WEBHOOK_URL}${webhookPath}`);
  } else {
    await bot.launch();
    console.log('📡 Polling rejimida ishga tushdi');
  }

  app.listen(PORT, () => console.log(`🚀 Server ${PORT}-portda tinglamoqda`));
}

main().catch((err) => {
  console.error('Botni ishga tushirishda xatolik:', err);
  process.exit(1);
});

process.once('SIGINT', () => { bot.stop('SIGINT'); require('./generators/cardGenerator').closeBrowser(); });
process.once('SIGTERM', () => { bot.stop('SIGTERM'); require('./generators/cardGenerator').closeBrowser(); });