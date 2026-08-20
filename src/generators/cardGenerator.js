const fs = require('fs');
const path = require('path');
const nodeHtmlToImage = require('node-html-to-image');
const { escapeHtml, findCustomBackground } = require('../utils/helpers');
const { getEventById, getStyleById, CARD_WIDTH, CARD_HEIGHT } = require('../utils/constants');

const TEMPLATES_DIR = path.join(__dirname, '..', 'templates');
const STYLES_DIR = path.join(TEMPLATES_DIR, 'styles');
const BACKGROUNDS_DIR = path.join(__dirname, '..', '..', 'templates'); // user's own Pinterest images go here
const FONTS_DIR = path.join(__dirname, '..', '..', 'assets', 'fonts');
const OUTPUT_DIR = path.join(__dirname, '..', '..', 'generated');

const BASE_HTML = fs.readFileSync(path.join(TEMPLATES_DIR, 'card.html'), 'utf-8');

// Base .name / .message font sizes as defined in each style's own CSS file —
// kept in sync manually since we compute inline overrides in JS.
const BASE_SIZES = {
  gradient: { name: 42, message: 30 },
  minimal: { name: 72, message: 26 },
  floral: { name: 56, message: 27 },
  elegant: { name: 64, message: 26 },
  luxury: { name: 60, message: 27 },
  modern: { name: 68, message: 26 },
  romantic: { name: 58, message: 28 }
};
const PHOTO_BASE_SIZES = { name: 54, message: 26 };

// Scales font size down as text gets longer, so long names/messages
// never overflow the card instead of relying on a fixed CSS size.
function scaleFor(length, breakpoints) {
  for (const [max, scale] of breakpoints) {
    if (length <= max) return scale;
  }
  return breakpoints[breakpoints.length - 1][1];
}

function nameFontSize(styleId, hasPhoto, name) {
  const base = (hasPhoto ? PHOTO_BASE_SIZES : BASE_SIZES[styleId]).name;
  const scale = scaleFor((name || '').trim().length, [
    [10, 1], [16, 0.88], [22, 0.75], [30, 0.62], [999, 0.5]
  ]);
  return Math.round(base * scale);
}

function messageFontSize(styleId, hasPhoto, message) {
  const base = (hasPhoto ? PHOTO_BASE_SIZES : BASE_SIZES[styleId]).message;
  const scale = scaleFor((message || '').trim().length, [
    [80, 1], [140, 0.88], [200, 0.78], [280, 0.68], [999, 0.58]
  ]);
  return Math.round(base * scale);
}

// When a Pinterest photo is used, each style's own text palette (built for
// its CSS-drawn background) usually won't read well over a photo. Instead of
// flattening everything to plain gray, we keep each style's signature accent
// hue for the title/name so the card still feels like "that style" — just
// set on a translucent panel so it stays legible over any photo.
const PHOTO_ACCENTS = {
  gradient: { title: '#8e3b6b', name: '#3a1f47', message: '#5a3a52' },
  minimal: { title: '#8a8a8a', name: '#1a1a1a', message: '#3d3d3d' },
  floral: { title: '#b5657e', name: '#4a3b3d', message: '#5c4a4c' },
  elegant: { title: '#8a6d1f', name: '#2a2a2a', message: '#4a4237' },
  luxury: { title: '#8a6d1f', name: '#2a2a2a', message: '#4a4237' },
  modern: { title: '#c0392b', name: '#1a1a1a', message: '#3a3a3a' },
  romantic: { title: '#d1547a', name: '#7a3b4c', message: '#8a5566' }
};

function buildPhotoOverrideCss(styleId) {
  const c = PHOTO_ACCENTS[styleId] || PHOTO_ACCENTS.minimal;
  return `
.card.has-bg { display: flex; align-items: center; justify-content: center; }
.card.has-bg::before, .card.has-bg::after { content: none; }
.card.has-bg .badge {
  position: static; width: 120px; height: 120px; margin: 0 auto 26px;
  border-radius: 50%; background: rgba(255,255,255,0.65);
  display: flex; align-items: center; justify-content: center;
  font-size: 56px; box-shadow: 0 8px 30px rgba(0,0,0,0.10);
}
.card.has-bg .content {
  position: static; width: 76%; max-width: 800px; text-align: center;
  background: rgba(255,255,255,0.76); backdrop-filter: blur(10px);
  border-radius: 28px; padding: 70px 60px; box-shadow: 0 12px 40px rgba(0,0,0,0.12);
}
.card.has-bg .title {
  font-family: 'CardDisplay', Georgia, serif; font-weight: 600;
  letter-spacing: 2px; text-transform: none; color: ${c.title}; margin-bottom: 24px;
}
.card.has-bg .title::before, .card.has-bg .title::after { content: none; }
.card.has-bg .name { font-weight: 600; color: ${c.name}; margin-bottom: 22px; background: none; -webkit-text-fill-color: initial; }
.card.has-bg .message { color: ${c.message}; line-height: 1.6; }
.card.has-bg .footer { position: absolute; bottom: 40px; left: 50%; transform: translateX(-50%); background: none; color: rgba(0,0,0,0.3); font-size: 14px; }
`;
}

// Optional user-provided fonts. Drop matching .ttf files into assets/fonts/
// and the card will pick them up automatically — no code changes needed.
const FONT_MAP = {
  CardDisplay: ['PlayfairDisplay-Bold.ttf', 'PlayfairDisplay-Regular.ttf'],
  CardBody: ['Roboto-Regular.ttf'],
  CardScript: ['DancingScript-Regular.ttf', 'GreatVibes-Regular.ttf']
};

function buildFontFaces() {
  let css = '';
  for (const [family, candidates] of Object.entries(FONT_MAP)) {
    for (const file of candidates) {
      const fontPath = path.join(FONTS_DIR, file);
      if (fs.existsSync(fontPath)) {
        css += `@font-face { font-family: '${family}'; src: url('file://${fontPath}'); }\n`;
      }
    }
  }
  return css;
}

/**
 * Renders a greeting card and returns the absolute path to the PNG file.
 * @param {Object} opts
 * @param {string} opts.eventId
 * @param {string} opts.styleId
 * @param {string} opts.name
 * @param {string} opts.message
 * @param {number|string} opts.userId - used to namespace the output file
 */
async function generateCard({ eventId, styleId, name, message, userId }) {
  const event = getEventById(eventId);
  const style = getStyleById(styleId);
  if (!event) throw new Error(`Unknown event: ${eventId}`);
  if (!style) throw new Error(`Unknown style: ${styleId}`);

  const styleCssPath = path.join(STYLES_DIR, `${styleId}.css`);
  const styleCss = fs.readFileSync(styleCssPath, 'utf-8');
  const fontFaces = buildFontFaces();

  const customBg = findCustomBackground(BACKGROUNDS_DIR, eventId, styleId);
  const backgroundTag = customBg
    ? `<img class="card-bg-image" src="file://${customBg}" />`
    : '';
  // Photos vary too much in color for any single style's text palette to
  // stay readable, so we override with a translucent panel (in that style's
  // own accent color) whenever a real background image is used.
  const photoOverrideCss = customBg ? buildPhotoOverrideCss(styleId) : '';

  const html = BASE_HTML
    .replace('{{STYLE_CSS}}', fontFaces + '\n' + styleCss)
    .replace('{{PHOTO_OVERRIDE_CSS}}', photoOverrideCss)
    .replace(/{{CARD_WIDTH}}/g, CARD_WIDTH)
    .replace(/{{CARD_HEIGHT}}/g, CARD_HEIGHT)
    .replace('{{STYLE_ID}}', styleId)
    .replace('{{PHOTO_CLASS}}', customBg ? 'has-bg' : '')
    .replace('{{BACKGROUND_IMAGE_TAG}}', backgroundTag)
    .replace('{{EVENT_EMOJI}}', event.label.split(' ')[0])
    .replace('{{EVENT_TITLE}}', escapeHtml(event.label.replace(/^\S+\s/, '')))
    .replace('{{NAME_FONT_SIZE}}', nameFontSize(styleId, !!customBg, name))
    .replace('{{MESSAGE_FONT_SIZE}}', messageFontSize(styleId, !!customBg, message))
    .replace('{{NAME}}', escapeHtml(name || ''))
    .replace('{{MESSAGE}}', escapeHtml(message || '').replace(/\n/g, '<br/>'))
    .replace('{{FOOTER_TEXT}}', "from Gulgina's Bot");

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const outputPath = path.join(OUTPUT_DIR, `card_${userId}_${Date.now()}.png`);

  const puppeteerArgs = {
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      // Docker containers give Chromium a tiny /dev/shm by default, which
      // crashes the renderer on startup — this is the #1 cause of
      // "Unable to get browser page" errors when running in Docker.
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--single-process',
      '--no-zygote'
    ]
  };
  // On servers where Chromium is installed via apt (see Dockerfile) rather
  // than downloaded by Puppeteer itself, point at the system binary.
  if (process.env.PUPPETEER_EXECUTABLE_PATH) {
    puppeteerArgs.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
  }

  await nodeHtmlToImage({
    output: outputPath,
    html,
    quality: 100,
    type: 'png',
    puppeteerArgs
  });

  return outputPath;
}

module.exports = { generateCard };