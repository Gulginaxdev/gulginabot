# 🎉 Gulgina's Bot v2

Tabrik kartochkalari yaratuvchi Telegram bot — **Canvas/Jimp emas, oddiy HTML + CSS** orqali render qilinadi (headless Chromium yordamida rasmga aylantiriladi).

## Nima o'zgardi (v1 → v2)

- Kartochkalar endi `node-canvas` bilan emas, **HTML/CSS shablonlar** orqali chiziladi — har bir stil alohida `.css` fayl, dizaynni o'zgartirish JS kodiga tegmasdan mumkin.
- 7 ta stil: Gradient, Minimal, Floral, Elegant, Luxury, Modern, Romantic — har biri butunlay boshqacha layout va palitra bilan.
- Pinterest'dan olingan fon rasmlarini `templates/<event>/<style>/` papkasiga qo'yish orqali ixtiyoriy qo'shish mumkin (`templates/README.md` ga qarang).
- Doim ishlab turadigan (sleep qilmaydigan) bepul hostlar uchun sozlangan: **Fly.io** (tavsiya etiladi) va Render/Railway.

## Loyiha tuzilishi

```
gulginas-bot/
├── src/
│   ├── bot.js                    # Kirish nuqtasi (Telegraf + Express health-check)
│   ├── handlers/                 # /start, /cancel, /admin, kartochka flow
│   ├── services/                 # session, user, statistics, greeting
│   ├── generators/
│   │   └── cardGenerator.js      # HTML+CSS → PNG render
│   ├── templates/
│   │   ├── card.html             # Umumiy shablon
│   │   └── styles/*.css          # Har bir stil uchun alohida CSS
│   ├── keyboards/                # Telegraf inline tugmalar
│   ├── utils/                    # constants, helpers
│   └── data/                     # users.json, statistics.json, greetings.json
├── templates/                    # <-- Pinterest fon rasmlaringiz shu yerga
├── assets/fonts/                 # Ixtiyoriy .ttf shriftlar
├── generated/                    # Yaratilgan kartochkalar (vaqtinchalik)
├── Dockerfile                    # Fly.io uchun
├── fly.toml                      # Fly.io konfiguratsiyasi
└── scripts/setup.js              # Birinchi marta sozlash
```

## Tezkor boshlash (lokal)

```bash
npm install
npm run setup      # BOT_TOKEN, ADMIN_ID so'raydi va .env yaratadi
npm start
```

`BOT_TOKEN` — @BotFather dan, `ADMIN_ID` — @userinfobot dan olinadi.

## Stil qo'shish / o'zgartirish

1. `src/utils/constants.js` dagi `STYLES` massiviga yangi `{ id, label }` qo'shing.
2. `src/templates/styles/<id>.css` faylini yarating — `.style-<id> .badge/.content/.title/.name/.message/.footer` klasslarini belgilang (mavjud fayllardan namuna oling).
3. Hammasi shu — kod boshqa joyda o'zgartirilmaydi.

## Fon rasm qo'shish (Pinterest)

`templates/<event_id>/<style_id>/` papkasiga rasm(lar) tashlang — bot avtomatik topib ishlatadi. Batafsil: `templates/README.md`.

## Deploy

### Fly.io (tavsiya etiladi — bepul, doim ishlab turadi)

```bash
# Fly CLI o'rnatish (bir marta)
curl -L https://fly.io/install.sh | sh

fly auth login
fly launch          # fly.toml allaqachon tayyor, savollarga "yo'q" deb javob bering (override qilmasin)
fly secrets set BOT_TOKEN=xxx ADMIN_ID=xxx WEBHOOK_URL=https://<app-nomi>.fly.dev
fly deploy
```

Dockerfile ichida Chromium tizim darajasida o'rnatiladi (puppeteer o'zi yuklab olmaydi) — bu build vaqtini va image hajmini kamaytiradi.

### Render.com

1. GitHub'ga push qiling
2. render.com → New → Web Service → repo ulang
3. Build: `npm install` / Start: `npm start`
4. Environment: `BOT_TOKEN`, `ADMIN_ID`, `PORT=10000`, `WEBHOOK_URL=https://<nom>.onrender.com`

⚠️ Bepul tarifda 15 daqiqa harakatsizlikdan so'ng "uxlab qoladi" — Fly.io shu muammoni oldini oladi.

### Railway.app

1. GitHub'ga push qiling
2. railway.app → New Project → Deploy from GitHub
3. `BOT_TOKEN`, `ADMIN_ID`, `PORT` environment o'zgaruvchilarini qo'shing — Node.js avtomatik aniqlanadi

### VPS (qo'lda)

```bash
npm install -g pm2
npm install
pm2 start src/bot.js --name gulginas-bot
pm2 save && pm2 startup
```

## Botni sinash

`WEBHOOK_URL` ni bo'sh qoldirsangiz, bot **polling** rejimida ishlaydi — lokal test uchun qulay, `.env` da `WEBHOOK_URL=` shunchaki bo'sh qoldiring.

## Buyruqlar

| Buyruq | Tavsif |
|---|---|
| `/start` | Bosh menyu |
| `/cancel` | Joriy jarayonni bekor qilish |
| `/admin` | Statistika (faqat `ADMIN_ID`) |

## Litsenziya

MIT
