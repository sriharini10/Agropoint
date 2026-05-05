/**
 * AgroPoint - Notification Module JS
 */
let notificationItems = [];

const notificationStatusTamil = {
  requested: 'கோரப்பட்டது',
  approved: 'அங்கீகரிக்கப்பட்டது',
  rejected: 'நிராகரிக்கப்பட்டது',
  in_use: 'பயன்பாட்டில் உள்ளது',
  completed: 'முடிந்தது',
  cancelled: 'ரத்து செய்யப்பட்டது',
  pending: 'நிலுவையில்',
  paid: 'செலுத்தப்பட்டது',
  refunded: 'பணம் திருப்பப்பட்டது',
  failed: 'தோல்வியடைந்தது',
};

const notificationTitleTamil = {
  'New order received': 'புதிய ஆர்டர் கிடைத்துள்ளது',
  'New equipment rental request': 'புதிய உபகரண வாடகை கோரிக்கை',
  'Equipment rental updated': 'உபகரண வாடகை புதுப்பிப்பு',
  'Order payment initiated': 'ஆர்டர் கட்டணம் தொடங்கப்பட்டுள்ளது',
  'Rental payment updated': 'வாடகை கட்டணம் புதுப்பிக்கப்பட்டது',
  'New product review': 'புதிய பொருள் மதிப்புரை',
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatNotificationDate(dateValue) {
  return new Date(dateValue || new Date()).toLocaleDateString('ta-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function tamilizeNotificationTitle(title = '') {
  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) return '';
  if (notificationTitleTamil[cleanTitle]) return notificationTitleTamil[cleanTitle];
  if (/^High Demand:/i.test(cleanTitle)) {
    return cleanTitle.replace(/^High Demand:\s*/i, 'அதிக தேவை: ');
  }
  return cleanTitle;
}

function tamilizeNotificationMessage(message = '') {
  const text = String(message || '').trim();
  if (!text) return '';
  if (/[அ-ஹ]/.test(text)) return text;

  let match = text.match(/^A new order has been placed for (\d+) item\(s\)\. Review it in Farmer Orders\.$/i);
  if (match) {
    return `${match[1]} பொருட்களுக்கு புதிய ஆர்டர் வைக்கப்பட்டுள்ளது. அதை விவசாயி ஆர்டர்கள் பகுதியில் பார்க்கவும்.`;
  }

  match = text.match(/^A farmer requested (.+)\. Review the request in My Equipment\.$/i);
  if (match) {
    return `${match[1]} க்கான வாடகை கோரிக்கை வந்துள்ளது. அதை என் உபகரணங்கள் பகுதியில் பார்க்கவும்.`;
  }

  match = text.match(/^Rental request for (.+) is now ([a-z_]+)\.$/i);
  if (match) {
    const status = notificationStatusTamil[match[2].toLowerCase()] || match[2];
    return `${match[1]} க்கான வாடகை கோரிக்கை தற்போது ${status}.`;
  }

  match = text.match(/^A ([A-Z]+) payment for Rs\.([0-9,]+) is linked to a new order\.$/i);
  if (match) {
    return `ரூ.${match[2]} தொகைக்கான ${match[1].toUpperCase()} கட்டணம் புதிய ஆர்டருடன் இணைக்கப்பட்டுள்ளது.`;
  }

  match = text.match(/^Rental payment is ([a-z_]+) for your equipment request\.$/i);
  if (match) {
    const status = notificationStatusTamil[match[1].toLowerCase()] || match[1];
    return `உங்கள் உபகரண கோரிக்கைக்கான வாடகை கட்டண நிலை ${status}.`;
  }

  match = text.match(/^A consumer left a (\d+)-star review on one of your delivered products\.$/i);
  if (match) {
    return `உங்கள் வழங்கப்பட்ட பொருட்களில் ஒன்றுக்கு ஒரு நுகர்வோர் ${match[1]} நட்சத்திர மதிப்புரை அளித்துள்ளார்.`;
  }

  match = text.match(/^High demand for (Organic )?(.+?)(?: near (.+)| in your area)\. (\d+) searches, (\d+) wishlist saves, and (\d+) interested consumers detected recently\. Consider updating stock or price\.$/i);
  if (match) {
    const organicLabel = match[1] ? 'இயற்கை ' : '';
    const cropName = match[2];
    const areaLabel = match[3] ? `${match[3]} அருகே` : 'உங்கள் பகுதியில்';
    return `${areaLabel} ${organicLabel}${cropName}க்கு அதிக தேவை உள்ளது. சமீபத்தில் ${match[4]} தேடல்கள், ${match[5]} விருப்பப்பட்டியல் சேமிப்புகள், மற்றும் ${match[6]} ஆர்வமுள்ள நுகர்வோர் பதிவாகியுள்ளனர். இருப்பு அல்லது விலையை புதுப்பிக்க பரிசீலிக்கவும்.`;
  }

  return text;
}

function renderNotifications(items = []) {
  const content = document.getElementById('contentArea');
  if (!content) return;

  content.innerHTML = items.length
    ? items.map((item) => `
        <div class="card mt-md">
          <div class="card-body">
            <h3>${escapeHtml(tamilizeNotificationTitle(item.title))}${item.type === 'demand_alert' ? ' 🔥' : ''}</h3>
            <p class="text-muted mt-sm">${escapeHtml(tamilizeNotificationMessage(item.message))}</p>
            <p class="text-muted mt-sm" style="font-size:12px;">${escapeHtml(formatNotificationDate(item.createdAt || new Date()))}</p>
          </div>
        </div>
      `).join('')
    : '<p class="text-muted">இன்னும் அறிவிப்புகள் இல்லை.</p>';
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;

  try {
    const data = await api.get('/notification');
    notificationItems = Array.isArray(data) ? data : [];
    renderNotifications(notificationItems);
  } catch (error) {
    const content = document.getElementById('contentArea');
    if (content) {
      content.innerHTML = '<p class="text-muted">அறிவிப்புகளை இப்போது ஏற்ற முடியவில்லை.</p>';
    }
  }
});

document.addEventListener(LANGUAGE_CHANGED_EVENT, () => {
  renderNotifications(notificationItems);
});
