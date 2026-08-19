const fs = require('fs');
const path = require('path');
const readline = require('readline');

const ROOT = path.join(__dirname, '..');
const ENV_PATH = path.join(ROOT, '.env');
const ENV_EXAMPLE_PATH = path.join(ROOT, '.env.example');

function ensureDataFiles() {
  const dataDir = path.join(ROOT, 'src', 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  const files = {
    'users.json': {},
    'statistics.json': { totalCards: 0, byEvent: {}, byStyle: {} }
  };
  for (const [name, initial] of Object.entries(files)) {
    const filePath = path.join(dataDir, name);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(initial, null, 2));
      console.log(`✅ Yaratildi: src/data/${name}`);
    }
  }
  fs.mkdirSync(path.join(ROOT, 'generated'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'assets', 'fonts'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'templates'), { recursive: true });
}

function ask(rl, question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function main() {
  ensureDataFiles();

  if (fs.existsSync(ENV_PATH)) {
    console.log('ℹ️  .env fayli allaqachon mavjud, o\'tkazib yuborildi.');
    return;
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log("\n🔧 Gulgina's Bot — birinchi marta sozlash\n");

  const token = await ask(rl, 'BOT_TOKEN (@BotFather dan oling): ');
  const adminId = await ask(rl, 'ADMIN_ID (@userinfobot dan oling): ');
  const port = (await ask(rl, 'PORT [3000]: ')) || '3000';
  const webhookUrl = await ask(rl, 'WEBHOOK_URL (bo\'sh qoldirsa polling ishlatiladi): ');

  rl.close();

  const envContent =
    `BOT_TOKEN=${token.trim()}\n` +
    `ADMIN_ID=${adminId.trim()}\n` +
    `PORT=${port.trim()}\n` +
    `WEBHOOK_URL=${webhookUrl.trim()}\n`;

  fs.writeFileSync(ENV_PATH, envContent);
  console.log('\n✅ .env fayli yaratildi. Botni ishga tushirish uchun: npm start\n');
}

main().catch((err) => {
  console.error('Sozlashda xatolik:', err);
  process.exit(1);
});
