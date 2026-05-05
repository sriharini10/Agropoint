/**
 * AgroPoint - AgroBot JS
 */
let botLang = 'en';
const role = session.getRole?.() || 'consumer';
const getAvatarLabel = (type) => (botLang === 'ta' ? (type === 'bot' ? 'பாட்' : 'நீங்கள்') : (type === 'bot' ? 'BOT' : 'YOU'));

const tamilText = {
  greeting: '\u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD! \u0BA8\u0BBE\u0BA9\u0BCD AgroBot. \u0B8E\u0BA9\u0BCD\u0BA9 \u0B89\u0BA4\u0BB5\u0BBF \u0BB5\u0BC7\u0BA3\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD?',
  placeholder: '\u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BAE\u0BCD \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 \u0BB5\u0BBE\u0B99\u0BCD\u0B95\u0BC1\u0BA4\u0BB2\u0BCD \u0BAA\u0BB1\u0BCD\u0BB1\u0BBF \u0B95\u0BC7\u0BB3\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD...',
  fail: '\u0B87\u0BAA\u0BCD\u0BAA\u0BCB\u0BA4\u0BC1 \u0BAA\u0BA4\u0BBF\u0BB2\u0BCD \u0BA4\u0BB0 \u0BAE\u0BC1\u0B9F\u0BBF\u0BAF\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8. \u0BAA\u0BBF\u0BA9\u0BCD\u0BA9\u0BB0\u0BCD \u0BAE\u0BC1\u0CAF\u0BB1\u0BCD\u0B9A\u0BBF\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD.',
  chips: [
    '\u0BAA\u0BAF\u0BBF\u0BB0\u0BCD \u0B8E\u0BAA\u0BCD\u0BAA\u0B9F\u0BBF \u0B9A\u0BC7\u0BB0\u0BCD\u0BAA\u0BCD\u0BAA\u0BA4\u0BC1?',
    '\u0B8E\u0BA9\u0BCD \u0B85\u0BB0\u0BC1\u0B95\u0BBF\u0BB2\u0BCD \u0BA4\u0BC7\u0BB5\u0BC8 \u0B8E\u0BA9\u0BCD\u0BA9?',
    '\u0B89\u0BAA\u0B95\u0BB0\u0BA3 \u0BB5\u0BBE\u0B9F\u0B95\u0BC8 \u0B89\u0BA4\u0BB5\u0BBF',
    '\u0B86\u0BB0\u0BCD\u0B9F\u0BB0\u0BCD \u0B8E\u0BAA\u0BCD\u0BAA\u0B9F\u0BBF \u0B9A\u0BC6\u0BAF\u0BCD\u0BB5\u0BA4\u0BC1?',
    '\u0B85\u0BB0\u0BC1\u0B95\u0BBF\u0BB2\u0BC1\u0BB3\u0BCD\u0BB3 \u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF\u0B95\u0BB3\u0BCD'
  ],
};

const englishChips = [
  'How to list crops?',
  'Crop demand near me',
  'Equipment rental help',
  'How to order?',
  'Nearby farmers',
];

const renderHistory = (history) => {
  history.forEach((entry) => {
    appendMessage(entry.query, 'user');
    appendMessage(entry.response, 'bot');
  });
};

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  changeBotLang();
  try {
    const history = await api.get('/chatbot');
    if (Array.isArray(history)) renderHistory(history);
  } catch (_) {
    // Keep the default greeting if history is unavailable.
  }
});

function changeBotLang() {
  botLang = document.getElementById('botLang').value;
  document.getElementById('greetingMsg').textContent = botLang === 'ta'
    ? tamilText.greeting
    : "Hi! I'm AgroBot. How can I help you today?";
  document.getElementById('chatInput').placeholder = botLang === 'ta'
    ? tamilText.placeholder
    : 'Ask me anything about farming or buying...';

  const chips = botLang === 'ta' ? tamilText.chips : englishChips;
  document.getElementById('quickChips').innerHTML = chips
    .map((text) => `<button class="chip" onclick="sendQuick(this.textContent)">${text}</button>`)
    .join('');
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
    appendMessage(result.response, 'bot');
  } catch (error) {
    removeTyping();
    appendMessage(botLang === 'ta' ? tamilText.fail : 'I could not respond right now. Please try again.', 'bot');
  }
}

function appendMessage(text, type) {
  const msgs = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = type === 'bot' ? 'bot-msg' : 'user-msg';
  div.innerHTML = type === 'bot'
    ? `<span class="msg-avatar">${getAvatarLabel('bot')}</span><div class="msg-bubble bot-bubble">${text}</div>`
    : `<div class="msg-bubble user-bubble">${text}</div><span class="msg-avatar">${getAvatarLabel('user')}</span>`;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function showTyping() {
  const msgs = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = 'bot-msg';
  div.id = 'typingIndicator';
  div.innerHTML = `<span class="msg-avatar">${getAvatarLabel('bot')}</span><div class="msg-bubble bot-bubble typing-indicator"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>`;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function removeTyping() {
  document.getElementById('typingIndicator')?.remove();
}
