/**
 * AgroPoint – Chat Module JS
 */
const chatState = {
  currentUser: null,
  conversations: [],
  contacts: [],
  activeConversationId: null,
  activePartner: null,
  messages: [],
  search: '',
  mode: 'server',
  refreshTimer: null,
};
const localizeChat = (en, ta) => getCurrentLanguage() === 'ta' ? ta : en;
const chatTamilValueMap = {
  chennai: 'சென்னை',
  madurai: 'மதுரை',
  salem: 'சேலம்',
  coimbatore: 'கோயம்புத்தூர்',
  mayiladuthurai: 'மயிலாடுதுறை',
  ooty: 'ஊட்டி',
  'tamil nadu': 'தமிழ்நாடு',
  'new contact': 'புதிய தொடர்பு',
  'agropoint user': 'AgroPoint பயனர்',
};

const CHAT_STORAGE_KEY = 'agro_chat_fallback_v1';
const NETWORK_STORAGE_KEY = 'agro_network_connections_v1';
const QUICK_TEMPLATES = [
  {
    key: 'inquiry',
    label: 'Product Inquiry',
    message: 'Hi! I am interested in your product. Can you share quantity, freshness, and delivery details?',
  },
  {
    key: 'negotiation',
    label: 'Price Negotiation',
    message: 'Can we discuss the price a little? Please share your best rate for a bulk order.',
  },
  {
    key: 'order',
    label: 'Order Confirmation',
    message: 'I would like to confirm this order. Please share the final amount and expected delivery time.',
  },
  {
    key: 'farming',
    label: 'Farming Details',
    message: 'Could you share farming details like crop variety, harvest date, and cultivation method?',
  },
];

function getQuickTemplates() {
  return [
    {
      key: 'inquiry',
      label: localizeChat('Product Inquiry', 'பொருள் விசாரணை'),
      message: localizeChat('Hi! I am interested in your product. Can you share quantity, freshness, and delivery details?', 'வணக்கம்! உங்கள் பொருளில் எனக்கு ஆர்வம் உள்ளது. அளவு, புத்துணர்ச்சி மற்றும் டெலிவரி விவரங்களை பகிர முடியுமா?'),
    },
    {
      key: 'negotiation',
      label: localizeChat('Price Negotiation', 'விலை பேச்சு'),
      message: localizeChat('Can we discuss the price a little? Please share your best rate for a bulk order.', 'விலையை கொஞ்சம் பேசலாமா? மொத்த ஆர்டருக்கு உங்கள் சிறந்த விலையை பகிரவும்.'),
    },
    {
      key: 'order',
      label: localizeChat('Order Confirmation', 'ஆர்டர் உறுதி'),
      message: localizeChat('I would like to confirm this order. Please share the final amount and expected delivery time.', 'இந்த ஆர்டரை உறுதிப்படுத்த விரும்புகிறேன். இறுதி தொகையும் எதிர்பார்க்கப்படும் டெலிவரி நேரத்தையும் பகிரவும்.'),
    },
    {
      key: 'farming',
      label: localizeChat('Farming Details', 'விவசாய விவரங்கள்'),
      message: localizeChat('Could you share farming details like crop variety, harvest date, and cultivation method?', 'பயிர் வகை, அறுவடை தேதி மற்றும் சாகுபடி முறையைப் போன்ற விவசாய விவரங்களை பகிர முடியுமா?'),
    },
  ];
}

const fallbackContactsByRole = {
  farmer: [
    { _id: 'demo-consumer-1', name: 'Priya Retail', roles: ['consumer'], location: { city: 'Chennai', state: 'Tamil Nadu' }, preferredLanguage: 'en', isVerified: true },
    { _id: 'demo-consumer-2', name: 'Arun Stores', roles: ['consumer'], location: { city: 'Madurai', state: 'Tamil Nadu' }, preferredLanguage: 'ta', isVerified: false },
  ],
  consumer: [
    { _id: 'demo-farmer-1', name: 'Kumar Farms', roles: ['farmer'], location: { city: 'Salem', state: 'Tamil Nadu' }, preferredLanguage: 'en', isVerified: true },
    { _id: 'demo-farmer-2', name: 'Muthu Organics', roles: ['farmer'], location: { city: 'Coimbatore', state: 'Tamil Nadu' }, preferredLanguage: 'ta', isVerified: true },
  ],
};

const getConversationId = (firstId, secondId) =>
  [String(firstId), String(secondId)].sort().join('_');

const getInitials = (name = 'A') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

const getActiveRoleLabel = (roles = []) => {
  const role = Array.isArray(roles) && roles.length ? String(roles[0]).toLowerCase() : 'user';
  const labels = {
    farmer: localizeChat('Farmer', 'விவசாயி'),
    consumer: localizeChat('Consumer', 'நுகர்வோர்'),
    user: localizeChat('User', 'பயனர்'),
  };
  return labels[role] || role.toUpperCase();
};

const localizeChatValue = (value) => {
  if (!value) return '';
  if (getCurrentLanguage() !== 'ta') return String(value);
  return chatTamilValueMap[String(value).trim().toLowerCase()] || String(value);
};

const localizeChatLocation = (location = {}) => {
  const city = localizeChatValue(location.city || '');
  const state = localizeChatValue(location.state || '');
  return [city, state].filter(Boolean).join(', ');
};

const formatChatTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  const locale = getCurrentLanguage() === 'ta' ? 'ta-IN' : 'en-IN';
  return sameDay
    ? date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleDateString(locale, { day: '2-digit', month: 'short' });
};

const escapeHtml = (value = '') =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const fallbackStore = {
  get() {
    return store.get(CHAT_STORAGE_KEY) || { conversations: {}, contacts: [] };
  },
  set(data) {
    store.set(CHAT_STORAGE_KEY, data);
  },
};

function getAcceptedNetworkConnectionIdsFromCache() {
  const me = session.getUser() || {};
  const myId = String(me._id || me.id || '');
  const saved = store.get(NETWORK_STORAGE_KEY);
  const connections = Array.isArray(saved) ? saved : [];

  return connections
    .filter((connection) =>
      connection?.status === 'accepted'
      && [String(connection.senderFarmerId), String(connection.receiverFarmerId)].includes(myId)
    )
    .map((connection) =>
      String(connection.senderFarmerId) === myId
        ? String(connection.receiverFarmerId)
        : String(connection.senderFarmerId)
    );
}

async function getAcceptedNetworkConnectionIds() {
  const me = session.getUser() || {};
  const myId = String(me._id || me.id || '');

  try {
    const connections = await api.get('/network');
    if (Array.isArray(connections)) {
      const normalizedConnections = connections.map((connection) => ({
        ...connection,
        connectionId: String(connection.connectionId || connection._id || ''),
        senderFarmerId: String(connection.senderFarmerId?._id || connection.senderFarmerId || ''),
        receiverFarmerId: String(connection.receiverFarmerId?._id || connection.receiverFarmerId || ''),
      }));
      store.set(NETWORK_STORAGE_KEY, normalizedConnections);

      return normalizedConnections
        .filter((connection) =>
          connection?.status === 'accepted'
          && [String(connection.senderFarmerId), String(connection.receiverFarmerId)].includes(myId)
        )
        .map((connection) =>
          String(connection.senderFarmerId) === myId
            ? String(connection.receiverFarmerId)
            : String(connection.senderFarmerId)
        );
    }
  } catch (_) {
    // Fall back to locally cached connections if the network API is unavailable.
  }

  return getAcceptedNetworkConnectionIdsFromCache();
}

async function loadConnectedFarmerContacts() {
  const me = session.getUser();
  const activeRole = session.getRole() || me?.activeRole || 'consumer';
  if (activeRole !== 'farmer') return [];

  const connectedIds = await getAcceptedNetworkConnectionIds();
  if (!connectedIds.length) return [];

  try {
    const nearbyFarmers = await api.get('/farmer/nearby');
    if (!Array.isArray(nearbyFarmers)) return [];

    return nearbyFarmers
      .filter((farmer) => connectedIds.includes(String(farmer._id)))
      .map((farmer) => ({
        _id: farmer._id,
        name: farmer.name || 'Farmer',
        roles: ['farmer'],
        activeRole: 'farmer',
        location: farmer.location || {},
        preferredLanguage: 'en',
        isVerified: false,
        conversationId: getConversationId(me?._id || me?.id || 'local-user', farmer._id),
      }));
  } catch (_) {
    const defaults = fallbackContactsByRole.consumer;
    return connectedIds.map((id, index) => {
      const match = defaults[index % defaults.length] || {};
      return {
        _id: id,
        name: match.name || `Connected Farmer ${index + 1}`,
        roles: ['farmer'],
        activeRole: 'farmer',
        location: match.location || {},
        preferredLanguage: match.preferredLanguage || 'en',
        isVerified: !!match.isVerified,
        conversationId: getConversationId(me?._id || me?.id || 'local-user', id),
      };
    });
  }
}

async function mergeConnectedFarmerContacts() {
  const connectedFarmers = await loadConnectedFarmerContacts();
  if (!connectedFarmers.length) return;

  const existingIds = new Set(chatState.contacts.map((contact) => String(contact._id)));
  connectedFarmers.forEach((farmer) => {
    if (!existingIds.has(String(farmer._id))) {
      chatState.contacts.push(farmer);
    }
  });
}

function seedFallbackData() {
  const me = session.getUser();
  const activeRole = session.getRole() || me?.activeRole || 'consumer';
  const defaultContacts = fallbackContactsByRole[activeRole] || fallbackContactsByRole.consumer;
  const cached = fallbackStore.get();

  if (!cached.contacts.length) {
    const conversations = {};
    defaultContacts.forEach((contact, index) => {
      const conversationId = getConversationId(me?._id || me?.id || 'local-user', contact._id);
      conversations[conversationId] = [
        {
          _id: `${conversationId}_1`,
          conversationId,
          senderId: contact._id,
          receiverId: me?._id || me?.id || 'local-user',
          senderName: contact.name,
          receiverName: me?.name || localizeChat('You', 'நீங்கள்'),
          message: index === 0
            ? localizeChat('Hello! I am available to discuss price, delivery, and order details here.', 'வணக்கம்! விலை, டெலிவரி மற்றும் ஆர்டர் விவரங்களை இங்கே பேசலாம்.')
            : localizeChat('Vanakkam! You can use this chat to ask about quality, stock, and farming details.', 'வணக்கம்! தரம், கையிருப்பு மற்றும் விவசாய விவரங்களை கேட்க இந்த உரையாடலைப் பயன்படுத்தலாம்.'),
          type: 'text',
          isRead: true,
          createdAt: new Date(Date.now() - (index + 1) * 3600000).toISOString(),
          updatedAt: new Date(Date.now() - (index + 1) * 3600000).toISOString(),
        },
      ];
    });
    fallbackStore.set({ contacts: defaultContacts, conversations });
  }
}

function getFallbackSummary() {
  seedFallbackData();
  const me = session.getUser();
  const localUserId = me?._id || me?.id || 'local-user';
  const cached = fallbackStore.get();
  const contacts = cached.contacts.map((contact) => ({
    ...contact,
    conversationId: getConversationId(localUserId, contact._id),
  }));
  const conversations = Object.entries(cached.conversations)
    .map(([conversationId, messages]) => {
      const partner = contacts.find((contact) => contact.conversationId === conversationId);
      const lastMessage = messages[messages.length - 1];
      return {
        conversationId,
        partner,
        lastMessage: lastMessage?.message || '',
        lastMessageType: lastMessage?.type || 'text',
        updatedAt: lastMessage?.createdAt || new Date().toISOString(),
        unreadCount: 0,
      };
    })
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  return {
    currentUser: me,
    contacts,
    conversations,
  };
}

function getFallbackMessages(conversationId) {
  const cached = fallbackStore.get();
  return {
    conversationId,
    messages: cached.conversations[conversationId] || [],
  };
}

function saveFallbackMessage(partner, text) {
  const me = session.getUser();
  const senderId = me?._id || me?.id || 'local-user';
  const conversationId = getConversationId(senderId, partner._id);
  const cached = fallbackStore.get();
  const list = cached.conversations[conversationId] || [];
  const message = {
    _id: `${conversationId}_${Date.now()}`,
    conversationId,
    senderId,
    receiverId: partner._id,
    senderName: me?.name || 'You',
    receiverName: partner.name,
    message: text,
    type: 'text',
    isRead: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  cached.conversations[conversationId] = [...list, message];
  if (!cached.contacts.some((contact) => contact._id === partner._id)) {
    cached.contacts.push(partner);
  }
  fallbackStore.set(cached);
  return message;
}

function resolveInitialSelection(conversations, contacts) {
  const params = new URLSearchParams(window.location.search);
  const requestedConversation = params.get('conversationId');
  const requestedPartnerId = params.get('partnerId');

  if (requestedConversation && conversations.some((item) => item.conversationId === requestedConversation)) {
    return conversations.find((item) => item.conversationId === requestedConversation);
  }
  if (requestedPartnerId) {
    const match =
      conversations.find((item) => String(item.partner?._id) === requestedPartnerId) ||
      contacts.find((item) => String(item._id) === requestedPartnerId);
    if (match) return match;
  }
  return conversations[0] || contacts[0] || null;
}

async function loadChatSummary() {
  try {
    const data = await api.get(`/chat${chatState.search ? `?q=${encodeURIComponent(chatState.search)}` : ''}`);
    chatState.mode = 'server';
    chatState.currentUser = data.currentUser || session.getUser();
    chatState.conversations = Array.isArray(data.conversations) ? data.conversations : [];
    chatState.contacts = Array.isArray(data.contacts) ? data.contacts : [];
  } catch (_) {
    chatState.mode = 'fallback';
    const data = getFallbackSummary();
    chatState.currentUser = data.currentUser || session.getUser();
    chatState.conversations = data.conversations;
    chatState.contacts = data.contacts;
  }

  await mergeConnectedFarmerContacts();
}

async function loadMessages(selection) {
  if (!selection) {
    chatState.activeConversationId = null;
    chatState.activePartner = null;
    chatState.messages = [];
    return;
  }

  const conversationId = selection.conversationId || getConversationId(chatState.currentUser?._id || chatState.currentUser?.id, selection._id);
  chatState.activeConversationId = conversationId;
  chatState.activePartner = selection.partner || selection;

  try {
    if (chatState.mode === 'server') {
      const data = await api.get(`/chat/${conversationId}`);
      chatState.messages = Array.isArray(data.messages) ? data.messages : [];
    } else {
      const data = getFallbackMessages(conversationId);
      chatState.messages = Array.isArray(data.messages) ? data.messages : [];
    }
  } catch (_) {
    const data = getFallbackMessages(conversationId);
    chatState.messages = Array.isArray(data.messages) ? data.messages : [];
    chatState.mode = 'fallback';
  }
}

function renderChatPage() {
  const content = document.getElementById('contentArea');
  const currentRole = session.getRole() || chatState.currentUser?.activeRole || 'consumer';
  const quickTemplates = getQuickTemplates();
  const counterpartLabel = currentRole === 'farmer'
    ? localizeChat('Consumers & Connected Farmers', 'நுகர்வோர் மற்றும் இணைந்த விவசாயிகள்')
    : localizeChat('Farmers', 'விவசாயிகள்');
  const selectedPartner = chatState.activePartner;
  const messagesMarkup = chatState.messages.length
    ? chatState.messages.map((message) => {
        const isMine = String(message.senderId) === String(chatState.currentUser?._id || chatState.currentUser?.id);
        return `
          <div class="chat-bubble-row ${isMine ? 'is-mine' : ''}">
            <div class="chat-bubble ${isMine ? 'chat-bubble--mine' : 'chat-bubble--theirs'}">
              <p>${escapeHtml(message.message)}</p>
              <span>${formatChatTime(message.createdAt)}</span>
            </div>
          </div>
        `;
      }).join('')
    : `
      <div class="chat-empty-state">
        <h3>${localizeChat('Start the conversation', 'உரையாடலை தொடங்குங்கள்')}</h3>
        <p>${localizeChat('Use chat for product inquiry, price negotiation, order confirmation, and sharing farming details.', 'பொருள் விவரம், விலை பேச்சு, ஆர்டர் உறுதி மற்றும் விவசாய தகவல்களுக்கு உரையாடலை பயன்படுத்துங்கள்.')}</p>
      </div>
    `;

  const conversationCards = [...chatState.conversations];
  chatState.contacts.forEach((contact) => {
    const alreadyVisible = conversationCards.some((conversation) => String(conversation.partner?._id) === String(contact._id));
    if (!alreadyVisible) {
      conversationCards.push({
        conversationId: contact.conversationId,
        partner: contact,
        lastMessage: '',
        updatedAt: '',
        unreadCount: 0,
      });
    }
  });

  content.innerHTML = `
    <section class="chat-hero card">
      <div class="card-body">
        <div class="chat-hero__top">
          <div>
            <p class="chat-kicker">${localizeChat('Farmer Chat & Communication', 'விவசாயி உரையாடல் மற்றும் தொடர்பு')}</p>
            <h2>${localizeChat('Direct conversations that reduce middlemen and build trust.', 'நடுத்தரர்களை குறைத்து நம்பிக்கையை உருவாக்கும் நேரடி உரையாடல்கள்.')}</h2>
            <p class="text-muted mt-sm">${localizeChat('Talk one-to-one about products, price, order confirmation, and farming details in a Meesho-style simple messaging flow.', 'பொருட்கள், விலை, ஆர்டர் உறுதி மற்றும் விவசாய விவரங்கள் குறித்து எளிய நேரடி உரையாடலை நடத்துங்கள்.')}</p>
          </div>
          <div class="chat-hero__status">
            <span class="badge badge-success">${getActiveRoleLabel([currentRole])}</span>
            <span class="badge badge-info">${chatState.mode === 'server' ? localizeChat('Live sync', 'நேரடி ஒத்திசைவு') : localizeChat('Local mode', 'உள்ளூர் முறை')}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="chat-shell mt-md">
      <aside class="chat-sidebar card">
        <div class="card-body">
          <div class="chat-sidebar__header">
            <div>
              <h3>${counterpartLabel}</h3>
              <p class="text-muted">${localizeChat('Open a chat or continue a recent conversation.', 'ஒரு உரையாடலைத் தொடங்கவும் அல்லது சமீபத்திய உரையாடலைத் தொடரவும்.')}</p>
            </div>
            <input id="chatSearchInput" class="form-input chat-search" type="search" placeholder="${localizeChat('Search name or city', 'பெயர் அல்லது நகரம் தேடவும்')}" value="${escapeHtml(chatState.search)}">
          </div>
          <div class="chat-list" id="chatConversationList">
            ${conversationCards.length ? conversationCards.map((entry) => `
              <button type="button" class="chat-contact ${entry.conversationId === chatState.activeConversationId ? 'is-active' : ''}" data-conversation-id="${entry.conversationId}" data-partner-id="${entry.partner?._id || ''}">
                <div class="chat-contact__avatar">${getInitials(entry.partner?.name || 'A')}</div>
                <div class="chat-contact__body">
                  <div class="chat-contact__row">
                    <strong>${escapeHtml(entry.partner?.name || localizeChat('Contact', 'தொடர்பு'))}</strong>
                    <span>${formatChatTime(entry.updatedAt)}</span>
                  </div>
                  <p>${escapeHtml(entry.lastMessage || `${localizeChatValue(entry.partner?.location?.city || localizeChat('New contact', 'புதிய தொடர்பு'))} • ${getActiveRoleLabel(entry.partner?.roles)}`)}</p>
                </div>
                ${entry.unreadCount ? `<span class="chat-contact__badge">${entry.unreadCount}</span>` : ''}
              </button>
            `).join('') : `<p class="text-muted">${localizeChat('No chat contacts available yet.', 'இன்னும் உரையாடல் தொடர்புகள் இல்லை.')}</p>`}
          </div>
        </div>
      </aside>

      <section class="chat-panel card">
        <div class="card-body chat-panel__body">
          ${selectedPartner ? `
            <div class="chat-panel__header">
              <div class="chat-partner">
                <div class="chat-contact__avatar chat-contact__avatar--large">${getInitials(selectedPartner.name)}</div>
                <div>
                  <h3>${escapeHtml(selectedPartner.name)}</h3>
                  <p class="text-muted">${escapeHtml(localizeChatLocation(selectedPartner.location || {}) || localizeChat('AgroPoint user', 'AgroPoint பயனர்'))}</p>
                </div>
              </div>
              <div class="chat-partner__meta">
                <span class="badge badge-info">${getActiveRoleLabel(selectedPartner.roles)}</span>
                <span class="badge ${selectedPartner.isVerified ? 'badge-success' : 'badge-warning'}">${selectedPartner.isVerified ? localizeChat('Verified', 'சரிபார்க்கப்பட்டது') : localizeChat('Unverified', 'சரிபார்க்கப்படவில்லை')}</span>
              </div>
            </div>

            <div class="chat-template-row">
              ${quickTemplates.map((template) => `
                <button type="button" class="chat-template-chip" data-template="${template.key}">
                  ${template.label}
                </button>
              `).join('')}
            </div>

            <div class="chat-messages" id="chatMessages">${messagesMarkup}</div>

            <form id="chatComposer" class="chat-composer">
              <textarea id="chatMessageInput" class="form-textarea chat-composer__input" placeholder="${localizeChat('Type your message here...', 'உங்கள் செய்தியை இங்கே எழுதுங்கள்...')}" rows="3"></textarea>
              <div class="chat-composer__actions">
                <p class="text-muted">${localizeChat('Use this space for negotiation, order clarity, and trust-building details.', 'விலை பேச்சு, ஆர்டர் தெளிவு மற்றும் நம்பிக்கை விவரங்களுக்கு இதைப் பயன்படுத்துங்கள்.')}</p>
                <button type="submit" class="btn btn-primary">${localizeChat('Send Message', 'செய்தியை அனுப்பு')}</button>
              </div>
            </form>
          ` : `
            <div class="chat-empty-state chat-empty-state--panel">
              <h3>${localizeChat('No conversation selected', 'எந்த உரையாடலும் தேர்ந்தெடுக்கப்படவில்லை')}</h3>
              <p>${localizeChat('Choose a farmer or consumer from the left to start chatting.', 'உரையாடலை தொடங்க இடப்புறத்தில் இருந்து விவசாயி அல்லது நுகர்வோரை தேர்ந்தெடுக்கவும்.')}</p>
            </div>
          `}
        </div>
      </section>
    </section>
  `;

  bindChatEvents();
  scrollMessagesToBottom();
}

function bindChatEvents() {
  document.getElementById('chatSearchInput')?.addEventListener('change', async (event) => {
    chatState.search = event.target.value.trim();
    await refreshChat(true);
  });

  document.querySelectorAll('.chat-contact').forEach((button) => {
    button.addEventListener('click', async () => {
      const partnerId = button.dataset.partnerId;
      const selection =
        chatState.conversations.find((entry) => entry.conversationId === button.dataset.conversationId) ||
        chatState.contacts.find((entry) => String(entry._id) === String(partnerId));
      await loadMessages(selection);
      renderChatPage();
    });
  });

  document.querySelectorAll('.chat-template-chip').forEach((button) => {
    button.addEventListener('click', () => {
      const template = getQuickTemplates().find((item) => item.key === button.dataset.template);
      const input = document.getElementById('chatMessageInput');
      if (!template || !input) return;
      input.value = template.message;
      input.focus();
    });
  });

  document.getElementById('chatComposer')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    await sendChatMessage();
  });
}

function scrollMessagesToBottom() {
  const panel = document.getElementById('chatMessages');
  if (panel) panel.scrollTop = panel.scrollHeight;
}

async function refreshChat(keepCurrentSelection = false) {
  const previousConversationId = keepCurrentSelection ? chatState.activeConversationId : null;
  await loadChatSummary();
  const selection =
    (previousConversationId &&
      chatState.conversations.find((item) => item.conversationId === previousConversationId)) ||
    (previousConversationId &&
      chatState.contacts.find((item) => item.conversationId === previousConversationId)) ||
    resolveInitialSelection(chatState.conversations, chatState.contacts);
  await loadMessages(selection);
  renderChatPage();
}

async function sendChatMessage() {
  const input = document.getElementById('chatMessageInput');
  const text = input?.value.trim();
  if (!text || !chatState.activePartner) return;

  if (input) input.value = '';

  try {
    if (chatState.mode === 'server') {
      await api.post('/chat', {
        receiverId: chatState.activePartner._id,
        message: text,
        type: 'text',
      });
    } else {
      saveFallbackMessage(chatState.activePartner, text);
    }
    await refreshChat(true);
  } catch (error) {
    saveFallbackMessage(chatState.activePartner, text);
    chatState.mode = 'fallback';
    toast.warning(error.message || localizeChat('Message saved locally. Server sync can continue later.', 'செய்தி உள்ளூரில் சேமிக்கப்பட்டது. சேவையக ஒத்திசைவு பின்னர் தொடரலாம்.'));
    await refreshChat(true);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  const content = document.getElementById('contentArea');
  content.innerHTML = '<div class="spinner"></div>';

  try {
    await refreshChat();
    clearInterval(chatState.refreshTimer);
    chatState.refreshTimer = setInterval(() => {
      refreshChat(true).catch(() => {});
    }, 8000);
  } catch (error) {
    content.innerHTML = `<div class="alert alert-error">${localizeChat('Unable to load chat right now.', 'உரையாடலை இப்போது ஏற்ற முடியவில்லை.')} ${escapeHtml(error.message || '')}</div>`;
  }
});

document.addEventListener(LANGUAGE_CHANGED_EVENT, () => {
  if (document.getElementById('contentArea')) renderChatPage();
});
