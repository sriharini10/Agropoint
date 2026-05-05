let botLang = (typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'en') === 'ta' ? 'ta' : 'en';
let currentQuickReplies = [];
let chatHistory = [];

const role = session.getRole?.() || 'consumer';
const roleLabel = role === 'farmer' ? 'farmer' : 'consumer';

const contentByLang = {
  en: {
    title: 'AgroBot',
    assistantFarmer: 'Farmer Assistant',
    assistantConsumer: 'Consumer Assistant',
    greetingFarmer: "Hi! I'm AgroBot. I can help you post crops, update stock, understand demand alerts, and manage orders.",
    greetingConsumer: "Hi! I'm AgroBot. I can help you find products, compare nearby farmers, order easily, and track deliveries.",
    placeholderFarmer: 'Ask about crop posting, pricing, demand alerts, or equipment rental...',
    placeholderConsumer: 'Ask about organic crops, nearby farmers, prices, or ordering...',
    send: 'Send',
    fail: 'I could not respond right now. Please try again.',
    chips: {
      farmer: ['How to post a crop?', 'How to update stock?', 'Best price range?', 'Why did I get a demand alert?', 'Equipment rental help'],
      consumer: ['Where can I get organic tomatoes?', 'Nearby farmers', 'How to order?', 'Best price for millets?', 'Which farmer has good ratings?'],
    },
  },
  ta: {
    title: 'அக்ரோபாட்',
    assistantFarmer: 'விவசாயி உதவியாளர்',
    assistantConsumer: 'நுகர்வோர் உதவியாளர்',
    greetingFarmer: 'வணக்கம்! நான் AgroBot. பயிர் பதிவு, ஸ்டாக் புதுப்பிப்பு, டிமாண்ட் அலர்ட், மற்றும் ஆர்டர் மேலாண்மையில் உதவுகிறேன்.',
    greetingConsumer: 'வணக்கம்! நான் AgroBot. பொருள் தேடல், அருகிலுள்ள விவசாயிகள், ஆர்டர், மற்றும் கண்காணிப்பில் உதவுகிறேன்.',
    placeholderFarmer: 'பயிர் பதிவு, விலை, டிமாண்ட் அலர்ட், அல்லது உபகரண வாடகை பற்றி கேளுங்கள்...',
    placeholderConsumer: 'இயற்கை பொருட்கள், அருகிலுள்ள விவசாயிகள், விலை, அல்லது ஆர்டர் பற்றி கேளுங்கள்...',
    send: 'அனுப்பு',
    fail: 'இப்போது பதில் தர முடியவில்லை. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.',
    chips: {
      farmer: ['பயிர் எப்படி பதிவு செய்வது?', 'ஸ்டாக்கை எப்படி புதுப்பிப்பது?', 'சிறந்த விலை எப்படி அமைப்பது?', 'டிமாண்ட் அலர்ட் என்றால் என்ன?', 'உபகரண வாடகை உதவி'],
      consumer: ['இயற்கை தக்காளி எங்கு கிடைக்கும்?', 'அருகிலுள்ள விவசாயிகள்', 'ஆர்டர் செய்வது எப்படி?', 'கேழ்வரகு விலை எப்படி அமைப்பது?', 'நல்ல மதிப்பீடு கொண்ட விவசாயி யார்?'],
    },
  },
};

const tamilValueMap = {
  'Consumer Assistant': 'நுகர்வோர் உதவியாளர்',
  'Farmer Assistant': 'விவசாயி உதவியாளர்',
  'How to post a crop?': 'பயிர் எப்படி பதிவு செய்வது?',
  'How to update stock?': 'ஸ்டாக்கை எப்படி புதுப்பிப்பது?',
  'Best price range?': 'சிறந்த விலை வரம்பு என்ன?',
  'Why did I get a demand alert?': 'எனக்கு டிமாண்ட் அலர்ட் ஏன் வந்தது?',
  'Equipment rental help': 'உபகரண வாடகை உதவி',
  'Nearby farmers': 'அருகிலுள்ள விவசாயிகள்',
  'How to order?': 'ஆர்டர் செய்வது எப்படி?',
  'Best price for millets?': 'கேழ்வரகு விலை எப்படி அமைப்பது?',
  'Which farmer has good ratings?': 'நல்ல மதிப்பீடு கொண்ட விவசாயி யார்?',
  'Where can I get organic tomatoes?': 'இயற்கை தக்காளி எங்கு கிடைக்கும்?',
  'Mayiladuthurai': 'மயிலாடுதுறை',
  'Tamil Nadu': 'தமிழ்நாடு',
  'Turmeric': 'மஞ்சள்',
  'grapes': 'திராட்சை',
  'orange': 'ஆரஞ்சு',
  'greens': 'கீரை',
  'tractor': 'டிராக்டர்',
  'available': 'கிடைக்கும்',
  'pending': 'நிலுவையில்',
  'confirmed': 'உறுதிப்படுத்தப்பட்டது',
  'cancelled': 'ரத்து செய்யப்பட்டது',
  'BOT': 'பாட்',
  'YOU': 'நீங்கள்',
};

const escapeHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const localizeSavedText = (text = '') => {
  if (botLang !== 'ta') return String(text || '');

  let output = String(text || '');
  const phraseReplacements = [
    ["Hi! I'm AgroBot.", 'வணக்கம்! நான் AgroBot.'],
    ['Hello ', 'வணக்கம் '],
    ['I am AgroBot, your AgroPoint smart assistant for farmers and consumers.', 'நான் AgroBot. விவசாயிகளுக்கும் நுகர்வோருக்கும் உதவும் AgroPoint உதவியாளர்.'],
    ['Location focus:', 'இடம்:'],
    ['Consumer order flow:', 'நுகர்வோர் ஆர்டர் நடைமுறை:'],
    ['Farmer order flow:', 'விவசாயி ஆர்டர் நடைமுறை:'],
    ['Equipment rental help:', 'உபகரண வாடகை உதவி:'],
    ['To update stock:', 'ஸ்டாக்கை புதுப்பிக்கும் வழி:'],
    ['For better pricing:', 'விலை அமைக்கும் போது கவனிக்கவும்:'],
    ['Here is the fastest crop posting flow:', 'பயிரை பதிவு செய்யும் எளிய நடைமுறை:'],
    ['Your recent order summary:', 'உங்கள் சமீபத்திய ஆர்டர் சுருக்கம்:'],
    ['Recent order summary:', 'சமீபத்திய ஆர்டர் சுருக்கம்:'],
    ['Recent listings:', 'சமீபத்திய பதிவுகள்:'],
    ['Your current product prices:', 'உங்கள் தற்போதைய பொருள் விலைகள்:'],
    ['Demand-oriented products near', 'அதிக தேவை உள்ள பொருட்கள் -'],
    ['Top nearby farmers for', 'அருகிலுள்ள நல்ல விவசாயிகள் -'],
    ['AgroBot prioritizes same-city farmers to improve freshness and lower delivery friction.', 'ஒரே நகர விவசாயிகளை முதலில் பார்க்கும்போது புதுமையும் டெலிவரியும் சிறப்பாக இருக்கும்.'],
    ['A demand alert means consumers have shown growing interest through search or wishlist activity.', 'டிமாண்ட் அலர்ட் என்பது தேடல் அல்லது விருப்பப்பட்டியல் மூலம் நுகர்வோர் ஆர்வம் அதிகரித்ததை குறிக்கும்.'],
    ['When you get one, check stock, price, and whether the listing is active and well-described.', 'அத்தகைய அலர்ட் வந்தால் ஸ்டாக், விலை, மற்றும் பதிவு செயலில் உள்ளதா என பார்க்கவும்.'],
    ['Use search filters for organic, location, and price to narrow the list further.', 'மேலும் துல்லியமான முடிவுக்கு இயற்கை, இடம், விலை வடிகட்டிகளை பயன்படுத்தவும்.'],
    ['Search page', 'தேடல் பக்கம்'],
    ['My Products', 'என் பொருட்கள்'],
    ['Orders', 'ஆர்டர்கள்'],
    ['Cart', 'கார்ட்'],
    ['Sidebar', 'பக்கப்பட்டி'],
    ['Add Crop', 'பயிர் சேர்க்க'],
    ['Organic', 'இயற்கை'],
    ['Rs.', '₹'],
  ];

  phraseReplacements.forEach(([from, to]) => {
    output = output.split(from).join(to);
  });

  Object.entries(tamilValueMap).forEach(([from, to]) => {
    output = output.replace(new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), to);
  });

  return output;
};

const formatMessage = (text = '') => escapeHtml(localizeSavedText(text)).replace(/\n/g, '<br>');
const getContent = () => contentByLang[botLang] || contentByLang.en;
const getDefaultQuickReplies = () => getContent().chips[roleLabel] || [];
const getAvatarLabel = (type) => {
  if (botLang !== 'ta') return type === 'bot' ? 'BOT' : 'YOU';
  return type === 'bot' ? 'பாட்' : 'நீங்கள்';
};

const getGreetingText = () => {
  const content = getContent();
  return roleLabel === 'farmer' ? content.greetingFarmer : content.greetingConsumer;
};

const renderStaticLabels = () => {
  const content = getContent();
  document.title = `AgroPoint - ${content.title}`;
  const titleNode = document.querySelector('.chatbot-header h2');
  if (titleNode) titleNode.textContent = content.title;
  const roleNode = document.getElementById('assistantRole');
  if (roleNode) roleNode.textContent = roleLabel === 'farmer' ? content.assistantFarmer : content.assistantConsumer;
  const sendBtn = document.getElementById('sendBtn');
  if (sendBtn) sendBtn.textContent = content.send;
};

const setGreeting = () => {
  const greetingNode = document.getElementById('greetingMsg');
  if (greetingNode) greetingNode.textContent = getGreetingText();
};

const setPlaceholder = () => {
  const content = getContent();
  const input = document.getElementById('chatInput');
  if (input) {
    input.placeholder = roleLabel === 'farmer'
      ? content.placeholderFarmer
      : content.placeholderConsumer;
  }
};

const renderQuickReplies = (quickReplies = getDefaultQuickReplies()) => {
  currentQuickReplies = Array.isArray(quickReplies) && quickReplies.length
    ? quickReplies.map((reply) => localizeSavedText(reply))
    : getDefaultQuickReplies();

  document.getElementById('quickChips').innerHTML = currentQuickReplies
    .map((text) => `<button class="chip" type="button" data-quick-reply="${escapeHtml(text)}">${escapeHtml(text)}</button>`)
    .join('');
};

const appendMessage = (text, type) => {
  const msgs = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = type === 'bot' ? 'bot-msg' : 'user-msg';
  div.innerHTML = type === 'bot'
    ? `<span class="msg-avatar">${escapeHtml(getAvatarLabel('bot'))}</span><div class="msg-bubble bot-bubble">${formatMessage(text)}</div>`
    : `<div class="msg-bubble user-bubble">${formatMessage(text)}</div><span class="msg-avatar">${escapeHtml(getAvatarLabel('user'))}</span>`;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
};

const renderHistory = (history = []) => {
  const msgs = document.getElementById('chatMessages');
  msgs.innerHTML = '';
  appendMessage(getGreetingText(), 'bot');
  history.forEach((entry) => {
    appendMessage(entry.query, 'user');
    appendMessage(entry.response, 'bot');
  });
};

const showTyping = () => {
  const msgs = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = 'bot-msg';
  div.id = 'typingIndicator';
  div.innerHTML = `<span class="msg-avatar">${escapeHtml(getAvatarLabel('bot'))}</span><div class="msg-bubble bot-bubble typing-indicator"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>`;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
};

const removeTyping = () => {
  document.getElementById('typingIndicator')?.remove();
};

function changeBotLang() {
  botLang = document.getElementById('botLang').value;
  renderStaticLabels();
  setGreeting();
  setPlaceholder();
  renderQuickReplies(currentQuickReplies.length ? currentQuickReplies : getDefaultQuickReplies());
  renderHistory(chatHistory);
}

function sendQuick(text) {
  document.getElementById('chatInput').value = text;
  sendMessage();
}

async function sendMessage() {
  const input = document.getElementById('chatInput');
  const query = input.value.trim();
  if (!query) return;

  input.value = '';
  appendMessage(query, 'user');
  showTyping();

  try {
    const result = await api.post('/chatbot', { query, lang: botLang, role });
    removeTyping();
    chatHistory.push({
      query,
      response: result.response,
      quickReplies: result.quickReplies,
      lang: botLang,
    });
    appendMessage(result.response, 'bot');
    renderQuickReplies(result.quickReplies);
  } catch (_) {
    removeTyping();
    appendMessage(getContent().fail, 'bot');
  }
}

window.changeBotLang = changeBotLang;
window.sendQuick = sendQuick;
window.sendMessage = sendMessage;

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;

  const botLangSelect = document.getElementById('botLang');
  if (botLangSelect) botLangSelect.value = botLang;

  renderStaticLabels();
  setGreeting();
  setPlaceholder();
  renderQuickReplies();
  renderHistory([]);

  document.getElementById('botLang').addEventListener('change', changeBotLang);
  document.getElementById('chatInput').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      sendMessage();
    }
  });
  document.getElementById('sendBtn').addEventListener('click', sendMessage);

  document.getElementById('quickChips').addEventListener('click', (event) => {
    const chip = event.target.closest('[data-quick-reply]');
    if (!chip) return;
    sendQuick(chip.getAttribute('data-quick-reply'));
  });

  try {
    const history = await api.get('/chatbot');
    if (Array.isArray(history) && history.length) {
      chatHistory = history;
      renderHistory(chatHistory);
      const latest = history[history.length - 1];
      if (latest?.quickReplies?.length) renderQuickReplies(latest.quickReplies);
    }
  } catch (_) {}
});
