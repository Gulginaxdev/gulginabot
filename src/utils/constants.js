// Event types the bot can generate cards for
const EVENTS = [
  { id: 'birthday', label: "🎂 Tug'ilgan kun" },
  { id: 'wedding', label: '💍 Nikoh to\'yi' },
  { id: 'ramadan', label: '🌙 Ramazon hayit' },
  { id: 'qurbon', label: '🐑 Qurbon hayit' },
  { id: 'newyear', label: '🎄 Yangi yil' },
  { id: 'march8', label: '🌷 8-mart' },
  { id: 'graduation', label: '🎓 Bitiruv' },
  { id: 'newbaby', label: '👶 Yangi chaqaloq' },
  { id: 'anniversary', label: '💐 Yubiley' }
];

// Visual styles — each maps to its own CSS file in src/templates/styles/
const STYLES = [
  { id: 'gradient', label: '🌈 Gradient' },
  { id: 'minimal', label: '⚪ Minimal' },
  { id: 'floral', label: '🌸 Floral' },
  { id: 'elegant', label: '🖤 Elegant' },
  { id: 'luxury', label: '✨ Luxury' },
  { id: 'modern', label: '🔷 Modern' },
  { id: 'romantic', label: '💗 Romantic' }
];

// Conversation flow steps used by sessionService
const STEPS = {
  IDLE: 'idle',
  CHOOSING_EVENT: 'choosing_event',
  CHOOSING_STYLE: 'choosing_style',
  ENTERING_NAME: 'entering_name',
  ENTERING_TEXT: 'entering_text',
  CONFIRMING: 'confirming'
};

// Card canvas size (portrait, good for Telegram photo preview)
const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1350;

function getEventById(id) {
  return EVENTS.find((e) => e.id === id);
}

function getStyleById(id) {
  return STYLES.find((s) => s.id === id);
}

module.exports = {
  EVENTS,
  STYLES,
  STEPS,
  CARD_WIDTH,
  CARD_HEIGHT,
  getEventById,
  getStyleById
};
