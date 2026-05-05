const Chatbot = require('../../../../database/models/Chatbot');
const User = require('../../../../database/models/User');
const Product = require('../../../../database/models/Product');
const Farmer = require('../../../../database/models/Farmer');
const Order = require('../../../../database/models/Order');
const Equipment = require('../../../../database/models/Equipment');
const Notification = require('../../../../database/models/Notification');

const MAX_HISTORY = 20;
const SEARCH_LIMIT = 5;

const tamilCropMap = {
  tomato: 'தக்காளி',
  paddy: 'நெல்',
  rice: 'அரிசி',
  millets: 'கேழ்வரகு',
  millet: 'கேழ்வரகு',
  onion: 'வெங்காயம்',
  banana: 'வாழைப்பழம்',
  mango: 'மாம்பழம்',
  brinjal: 'கத்திரிக்காய்',
  chilli: 'மிளகாய்',
};

const detectLanguage = (text = '', lang) => {
  if (lang === 'en' || lang === 'ta') return lang;
  return /[\u0B80-\u0BFF]/.test(text) ? 'ta' : 'en';
};

const escapeRegex = (value = '') => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeText = (value = '') =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const dedupe = (items = []) => [...new Set(items.filter(Boolean))];

const formatRating = (value) => Number(value || 0).toFixed(1);
const tamilValueMap = {
  'tamil nadu': 'தமிழ்நாடு',
  mayiladuthurai: 'மயிலாடுதுறை',
  chennai: 'சென்னை',
  madurai: 'மதுரை',
  salem: 'சேலம்',
  coimbatore: 'கோயம்புத்தூர்',
  ooty: 'ஊட்டி',
  tractor: 'டிராக்டர்',
  greens: 'கீரை',
  orange: 'ஆரஞ்சு',
  turmeric: 'மஞ்சள்',
  grapes: 'திராட்சை',
  pending: 'நிலுவையில்',
  confirmed: 'உறுதிப்படுத்தப்பட்டது',
  cancelled: 'ரத்து செய்யப்பட்டது',
  packed: 'பொதி செய்யப்பட்டது',
  shipped: 'அனுப்பப்பட்டது',
  delivered: 'வழங்கப்பட்டது',
  available: 'கிடைக்கும்',
  unavailable: 'கிடைக்காது',
  booked: 'முன்பதிவு செய்யப்பட்டது',
  mixed: 'கலப்பு',
  organic: 'இயற்கை',
};

const localizeTamilValue = (value = '') => {
  const key = String(value || '').trim().toLowerCase();
  return tamilValueMap[key] || tamilCropMap[key] || String(value || '');
};

const localizeProductName = (product, lang = 'en') => {
  if (lang !== 'ta') return product?.name || '';
  return product?.nameTa || localizeTamilValue(product?.name || '');
};

const localizeCity = (city = '', lang = 'en') => (
  lang === 'ta' ? localizeTamilValue(city) : String(city || '')
);

const localizeUnit = (unit = '', lang = 'en') => {
  if (lang !== 'ta') return unit || 'kg';
  const unitMap = { kg: 'கிலோ', dozen: 'டஜன்', piece: 'பீஸ்', litre: 'லிட்டர்', ton: 'டன்' };
  return unitMap[String(unit || '').toLowerCase()] || unit || 'கிலோ';
};

const formatCurrency = (value, lang = 'en') => (
  lang === 'ta'
    ? `₹${Number(value || 0).toLocaleString('en-IN')}`
    : `Rs.${Number(value || 0).toLocaleString('en-IN')}`
);

const formatStatusLabel = (status, lang = 'en') => (
  lang === 'ta' ? localizeTamilValue(status) : String(status)
);

const getLanguagePack = (lang = 'en') => lang === 'ta'
  ? {
      yourArea: 'உங்கள் பகுதி',
      unknownCity: 'இடம் இல்லை',
      welcome: (name) => `வணக்கம் ${name || ''}! நான் AgroBot. விவசாயிகளுக்கும் வாங்குபவர்களுக்கும் விரைவான உதவி தருகிறேன்.`,
      fallbackFarmer: 'நான் பயிர் பதிவு, கையிருப்பு புதுப்பிப்பு, விலை அமைப்பு, ஆர்டர் நடைமுறை, டெலிவரி, உபகரண வாடகை மற்றும் தேவை அறிவிப்புகள் பற்றி உதவ முடியும்.',
      fallbackConsumer: 'நான் பொருள் தேடல், அருகிலுள்ள விவசாயிகள், இயற்கை தேர்வுகள், ஆர்டர் உதவி, கண்காணிப்பு மற்றும் நம்பகமான விவசாயி பரிந்துரைகள் பற்றி உதவ முடியும்.',
      noProductMatch: (city) => `${city} பகுதியில் இதற்கு சரியான பொருள் உடனே கிடைக்கவில்லை. வேறு crop பெயர் அல்லது organic filter வைத்து முயற்சிக்கலாம்.`,
      noFarmerMatch: (city) => `${city} பகுதியில் போதுமான farmer data இல்லை. மேலும் location details சேர்த்தால் suggestions மேம்படும்.`,
      quickReplies: {
        farmer: ['பயிர் எப்படி பதிவு செய்வது?', 'கையிருப்பை எப்படி புதுப்பிப்பது?', 'சிறந்த விலையை எப்படி அமைப்பது?', 'தேவை அறிவிப்பு என்றால் என்ன?', 'உபகரண வாடகை உதவி'],
        consumer: ['இயற்கை தக்காளி எங்கே கிடைக்கும்?', 'அருகிலுள்ள விவசாயிகள்', 'ஆர்டர் செய்வது எப்படி?', 'கேழ்வரகு விலையை எப்படி அமைப்பது?', 'நல்ல மதிப்பீடு கொண்ட விவசாயி யார்?'],
      },
    }
  : {
      yourArea: 'your area',
      unknownCity: 'unknown city',
      welcome: (name) => `Hello ${name || ''}! I am AgroBot, your AgroPoint smart assistant for farmers and consumers.`,
      fallbackFarmer: 'I can help with crop posting, stock updates, pricing, order flow, delivery, equipment rental, and demand alerts.',
      fallbackConsumer: 'I can help with product search, nearby farmers, organic options, trust signals, ordering, and order tracking.',
      noProductMatch: (city) => `I could not find a strong product match in ${city} yet. Try a crop name, organic keyword, or nearby city.`,
      noFarmerMatch: (city) => `I do not have enough nearby farmer data for ${city} yet. More farmer location profiles will improve suggestions.`,
      quickReplies: {
        farmer: ['How to post a crop?', 'How to update stock?', 'Best price range?', 'Why did I get a demand alert?', 'Equipment rental help'],
        consumer: ['Where can I get organic tomatoes?', 'Nearby farmers', 'How to order?', 'Best price for millets?', 'Which farmer has good ratings?'],
      },
    };

const buildLines = (...sections) => sections.filter(Boolean).join('\n');

const getIntent = (query = '') => {
  if (!query.trim()) return 'general';
  if (/(hello|hi|hey|start|வணக்கம்)/i.test(query)) return 'greeting';
  if (/(post|list|add).*(crop|product)|crop listing|பயிர்.*(சேர்|பதிவு)/i.test(query)) return 'crop_listing';
  if (/(stock|inventory|quantity|update stock)/i.test(query)) return 'stock_update';
  if (/(price|pricing|rate|best price|profit)/i.test(query)) return 'pricing';
  if (/(organic|இயற்கை)/i.test(query)) return 'organic';
  if (/(demand|trending|sell|market|best crop|demand alert)/i.test(query)) return 'market_demand';
  if (/(order|checkout|cart|track|delivery|accept order|manage delivery)/i.test(query)) return 'orders';
  if (/(equipment|rental|rent tool|rent machine)/i.test(query)) return 'equipment';
  if (/(notification|alert)/i.test(query)) return 'notifications';
  if (/(nearby|near me|location|farmer nearby|ratings|trust)/i.test(query)) return 'nearby_farmers';
  if (/(search|get|buy|where can i|get organic|price for|farmer has)/i.test(query)) return 'product_search';
  if (/(chat|message|communicate)/i.test(query)) return 'communication';
  return 'general';
};

const extractSearchTerms = (query = '') => {
  const normalized = normalizeText(query);
  const stopWords = new Set([
    'how', 'to', 'a', 'the', 'is', 'in', 'near', 'me', 'where', 'can', 'i', 'get', 'buy', 'best',
    'price', 'for', 'find', 'farmer', 'farmers', 'good', 'has', 'with', 'my', 'please', 'show',
    'organic', 'order', 'track', 'help', 'what', 'which', 'and', 'nearby', 'consumer', 'from',
    'sell', 'crop', 'products', 'product',
  ]);
  return dedupe(
    normalized
      .split(' ')
      .filter((token) => token && !stopWords.has(token)),
  ).slice(0, 3);
};

const findSuggestedProducts = async ({ query, city, organicOnly = false }) => {
  const terms = extractSearchTerms(query);
  if (!terms.length) return [];

  const regexes = terms.map((term) => new RegExp(escapeRegex(term), 'i'));
  const products = await Product.find({
    isActive: true,
    stock: { $gt: 0 },
    ...(organicOnly ? { isOrganic: true } : {}),
    $or: [
      { name: { $in: regexes } },
      { nameTa: { $in: regexes } },
      { searchTags: { $elemMatch: { $in: regexes } } },
    ],
  })
    .populate('farmerId', 'name location')
    .sort({ isOrganic: -1, rating: -1, totalSales: -1, stock: -1 })
    .limit(SEARCH_LIMIT * 2);

  return products
    .sort((a, b) => {
      const aSameCity = city && a.location?.city && a.location.city.toLowerCase() === city.toLowerCase();
      const bSameCity = city && b.location?.city && b.location.city.toLowerCase() === city.toLowerCase();
      return Number(bSameCity) - Number(aSameCity) || (b.rating || 0) - (a.rating || 0);
    })
    .slice(0, SEARCH_LIMIT);
};

const getNearbyFarmerSuggestions = async (user) => {
  const farmers = await Farmer.find().populate('userId', 'name location');
  return farmers
    .filter((farmer) => farmer.userId && String(farmer.userId._id) !== String(user._id))
    .map((farmer) => ({
      name: farmer.userId.name,
      city: farmer.userId.location?.city || '',
      farmType: farmer.farmType || 'mixed',
      rating: Number(farmer.rating || 0),
      verified: !!farmer.isVerified,
      nearby: !!(
        user.location?.city
        && farmer.userId.location?.city
        && user.location.city.toLowerCase() === farmer.userId.location.city.toLowerCase()
      ),
    }))
    .sort((a, b) => Number(b.nearby) - Number(a.nearby) || Number(b.verified) - Number(a.verified) || b.rating - a.rating)
    .slice(0, 4);
};

const pickTopDemandProducts = async (city) => Product.find({
  isActive: true,
  ...(city ? { 'location.city': new RegExp(`^${escapeRegex(city)}$`, 'i') } : {}),
})
  .sort({ stock: 1, totalSales: -1, rating: -1 })
  .limit(5);

const getFarmerSnapshot = async (userId) => {
  const [myProducts, myEquipment, recentOrders, demandAlerts] = await Promise.all([
    Product.find({ farmerId: userId, isActive: true }).select('name price stock unit isOrganic totalSales').sort({ updatedAt: -1 }).limit(5),
    Equipment.find({ ownerFarmerId: userId }).select('name availabilityStatus rentalPricePerDay').sort({ updatedAt: -1 }).limit(5),
    Order.find({ 'items.farmerId': userId }).select('status items createdAt').sort({ createdAt: -1 }).limit(8),
    Notification.find({ userId, type: 'demand_alert' }).select('title message createdAt').sort({ createdAt: -1 }).limit(3),
  ]);

  const orderSummary = recentOrders.reduce((acc, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1;
    return acc;
  }, {});

  return { myProducts, myEquipment, orderSummary, demandAlerts };
};

const getConsumerSnapshot = async (userId) => {
  const orders = await Order.find({ consumerId: userId }).select('status totalAmount createdAt').sort({ createdAt: -1 }).limit(8);
  const orderSummary = orders.reduce((acc, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1;
    return acc;
  }, {});
  return { orders, orderSummary };
};

const formatProductSuggestion = (product, langPack, lang = 'en') => {
  const city = localizeCity(product.location?.city || langPack.unknownCity, lang);
  const farmerName = product.farmerId?.name || (lang === 'ta' ? 'விவசாயி' : 'Farmer');
  const productName = localizeProductName(product, lang);
  const unit = localizeUnit(product.unit || 'kg', lang);
  const organicLabel = product.isOrganic
    ? (lang === 'ta' ? ' - இயற்கை' : ' organic')
    : '';

  if (lang === 'ta') {
    return `${productName}${organicLabel} - ${formatCurrency(product.price, lang)}/${unit}, விவசாயி: ${farmerName}, இடம்: ${city}`;
  }

  return `${productName}${organicLabel} - ${formatCurrency(product.price, lang)}/${unit} from ${farmerName} in ${city}`;
};

const formatFarmerSuggestion = (farmer, lang = 'en') => {
  if (lang === 'ta') {
    return `${farmer.name} (${localizeCity(farmer.city || 'இடம் இல்லை', lang)}, ${localizeTamilValue(farmer.farmType || 'mixed')}, மதிப்பீடு ${formatRating(farmer.rating)})`;
  }
  return `${farmer.name} (${farmer.city || 'unknown city'}, ${farmer.farmType}, rating ${formatRating(farmer.rating)})`;
};

const buildGreeting = ({ langPack, user, role, city, lang }) => buildLines(
  langPack.welcome(user.name),
  role === 'farmer' ? langPack.fallbackFarmer : langPack.fallbackConsumer,
  city ? (lang === 'ta' ? `இடம்: ${localizeCity(city, lang)}.` : `Location focus: ${city}.`) : null,
);

const buildCropListingResponse = ({ lang, role, snapshot }) => {
  if (lang === 'ta') {
    return role === 'farmer'
      ? buildLines(
          'பயிரை பதிவு செய்யும் எளிய நடைமுறை:',
          '1. பக்கப்பட்டியில் உள்ள பயிர் சேர்க்க பகுதியைத் திறக்கவும்.',
          '2. பயிர் பெயர், வகை, அளவுக்கூறு, கையிருப்பு, விலை மற்றும் விளக்கத்தை உள்ளிடவும்.',
          '3. இயற்கை விளைச்சல் என்றால் இயற்கை விருப்பத்தை இயக்கவும்.',
          `4. சேமித்த பிறகு என் பொருட்கள் பகுதியில் திருத்தலாம். தற்போது நீங்கள் ${snapshot?.myProducts?.length || 0} செயலில் உள்ள பதிவுகளை வைத்துள்ளீர்கள்.`,
        )
      : 'பயிர் பதிவு வசதி விவசாயிகளுக்கானது. நீங்கள் நுகர்வோராக தேடல் பக்கம் மூலம் பொருட்களை பார்த்து ஆர்டர் செய்யலாம்.';
  }

  return role === 'farmer'
    ? buildLines(
        'Here is the fastest crop posting flow:',
        '1. Open Add Crop from the sidebar.',
        '2. Enter crop name, category, stock, unit, price, and a short description.',
        '3. Turn on the organic toggle if the crop is organic.',
        `4. Save it, then manage it from My Products. You currently have ${snapshot?.myProducts?.length || 0} active product listings.`,
      )
    : 'Crop listing is a farmer feature. As a consumer you can use search, filters, and nearby farmer suggestions to place orders.';
};

const buildStockResponse = ({ lang, snapshot }) => {
  const topProducts = snapshot?.myProducts || [];
  if (lang === 'ta') {
    if (!topProducts.length) return 'கையிருப்பை புதுப்பிப்பதற்கு முதலில் ஒரு பயிரை பதிவு செய்ய வேண்டும். பின்னர் என் பொருட்கள் பகுதியில் அளவு மற்றும் கிடைப்பை மாற்றலாம்.';
    return buildLines(
      'ஸ்டாக்கை புதுப்பிக்கும் வழி:',
      '1. என் பொருட்கள் பக்கத்தை திறக்கவும்.',
      '2. தேவையான பயிரை திருத்தி கையிருப்பு எண்ணிக்கையை மாற்றவும்.',
      '3. கையிருப்பு காலியாகாமல் பார்த்துக்கொள்ளுங்கள்; அதனால் ஆர்டர்கள் தவறாமல் கிடைக்கும்.',
      `சமீபத்திய பதிவுகள்: ${topProducts.map((item) => `${item.name} (${item.stock} ${item.unit || 'kg'})`).join(', ')}.`,
    );
  }

  if (!topProducts.length) return 'Add at least one crop first, then update quantities from My Products.';
  return buildLines(
    'To update stock:',
    '1. Open My Products.',
    '2. Edit the crop and change the stock quantity.',
    '3. Keep low-stock items updated so demand alerts convert into real orders.',
    `Recent listings: ${topProducts.map((item) => `${item.name} (${item.stock} ${item.unit || 'kg'})`).join(', ')}.`,
  );
};

const buildPricingResponse = ({ lang, demandProducts, snapshot, city }) => {
  const demandSummary = demandProducts.slice(0, 3).map((item) => `${item.name} (Rs.${Number(item.price || 0).toLocaleString('en-IN')}/${item.unit || 'kg'})`).join(', ');
  const myProducts = snapshot?.myProducts || [];

  if (lang === 'ta') {
    return buildLines(
      'விலை அமைக்கும் போது கவனிக்கவும்:',
      '1. அருகிலுள்ள பட்டியல்களுடன் ஒப்பிடும்போது மிக அதிகமாகவும் மிகக் குறைவாகவும் விலை வைக்க வேண்டாம்.',
      '2. இயற்கை பொருட்களுக்கு மிதமான கூடுதல் விலை வைக்கலாம்.',
      demandSummary ? `${city || 'உங்கள் பகுதியில்'} தேவை உள்ள பொருட்கள்: ${demandSummary}.` : null,
      myProducts.length ? `உங்கள் தற்போதைய பொருட்கள்: ${myProducts.map((item) => `${item.name} - ₹${Number(item.price || 0).toLocaleString('en-IN')}`).join(', ')}.` : null,
    );
  }

  return buildLines(
    'For better pricing:',
    '1. Stay close to nearby market prices, then adjust for freshness, quality, and delivery.',
    '2. Organic produce can justify a moderate premium if the listing is clearly marked.',
    demandSummary ? `Demand-oriented products near ${city || 'you'}: ${demandSummary}.` : null,
    myProducts.length ? `Your current product prices: ${myProducts.map((item) => `${item.name} - Rs.${Number(item.price || 0).toLocaleString('en-IN')}`).join(', ')}.` : null,
  );
};

const buildDemandResponse = ({ lang, role, city, demandProducts, snapshot }) => {
  const alerts = snapshot?.demandAlerts || [];
  if (lang === 'ta') {
    return buildLines(
      demandProducts.length
        ? `${city || 'உங்கள் பகுதியில்'} தேவை அதிகமாக உள்ள பயிர்கள்: ${demandProducts.map((item) => tamilCropMap[item.name.toLowerCase()] || item.name).join(', ')}.`
        : `${city || 'உங்கள் பகுதியில்'} தேவை தொடர்பான தரவு இப்போது குறைவாக உள்ளது.`,
      role === 'farmer' ? 'கையிருப்பு குறைவாக இருக்கும் நல்ல விற்பனை பொருட்களை முதலில் மீண்டும் நிரப்புங்கள்.' : 'அருகிலுள்ள விவசாயிகளை முதலில் பார்க்கும்போது டெலிவரி எளிதாக இருக்கும்.',
      alerts.length ? `சமீபத்திய தேவை அறிவிப்புகள்: ${alerts.map((item) => item.title).join(', ')}.` : null,
    );
  }

  return buildLines(
    demandProducts.length
      ? `High-demand crops near ${city || 'you'}: ${demandProducts.map((item) => item.name).join(', ')}.`
      : `I do not have enough demand data for ${city || 'your area'} yet.`,
    role === 'farmer'
      ? 'A good next step is to restock low-stock items and keep pricing competitive.'
      : 'Checking nearby farmers first usually improves freshness and delivery speed.',
    alerts.length ? `Recent demand alerts: ${alerts.map((item) => item.title).join(', ')}.` : null,
  );
};

const buildOrdersResponse = ({ lang, role, snapshot }) => {
  const summary = snapshot?.orderSummary || {};
  const statusText = Object.keys(summary).length
    ? Object.entries(summary).map(([status, count]) => `${count} ${formatStatusLabel(status, lang)}`).join(', ')
    : null;

  if (lang === 'ta') {
    return role === 'farmer'
      ? buildLines(
          'Farmer order flow:',
          '1. Orders பகுதியில் புதிய order-ஐ திறக்கவும்.',
          '2. Confirm செய்த பிறகு packed, shipped, delivered என்று update செய்யவும்.',
          '3. Customer-க்கு chat மூலம் quality, quantity, delivery பற்றி பதில் அளிக்கவும்.',
          statusText ? `Recent order summary: ${statusText}.` : 'Recent farmer order data இப்போது இல்லை.',
        )
      : buildLines(
          'Consumer order flow:',
          '1. Search page-ல் பொருளை திறந்து cart-ல் சேர்.',
          '2. Cart-ல் quantity update செய்து checkout செய்யவும்.',
          '3. Orders பகுதியில் pending, confirmed, shipped, delivered status-ஐ track செய்யலாம்.',
          statusText ? `உங்கள் சமீபத்திய ஆர்டர் சுருக்கம்: ${statusText}.` : null,
        );
  }

  return role === 'farmer'
    ? buildLines(
        'Farmer order flow:',
        '1. Open the order from Orders.',
        '2. Confirm it, then move it through packed, shipped, and delivered.',
        '3. Use chat if the customer needs quantity or delivery clarification.',
        statusText ? `Recent order summary: ${statusText}.` : 'No recent farmer order data found yet.',
      )
    : buildLines(
        'Consumer order flow:',
        '1. Add the product to cart from search or product listing.',
        '2. Review quantity and checkout.',
        '3. Track status from Orders as it moves from pending to delivered.',
        statusText ? `Your recent order summary: ${statusText}.` : null,
      );
};

const buildEquipmentResponse = ({ lang, role, city, snapshot }) => {
  const equipmentList = snapshot?.myEquipment || [];
  if (lang === 'ta') {
    return role === 'farmer'
      ? buildLines(
          'Equipment rental உதவி:',
          '1. My Equipment-ல் machine அல்லது tool details சேர்க்கவும்.',
          '2. Daily rent, deposit, location, availability set செய்யவும்.',
          '3. Rental requests வந்தால் approve அல்லது reject செய்யலாம்.',
          equipmentList.length ? `உங்கள் equipment: ${equipmentList.map((item) => `${item.name} (${item.availabilityStatus})`).join(', ')}.` : 'இப்போது உங்கள் கணக்கில் equipment listing இல்லை.',
        )
      : 'உபகரண வாடகை வசதி தற்போது விவசாயி-முதல்-விவசாயி பயன்பாட்டிற்காக உள்ளது. நுகர்வோர் பொருள் தேடல், அருகிலுள்ள விவசாயிகள் மற்றும் ஆர்டர் வசதிகளை பயன்படுத்தலாம்.';
  }

  return role === 'farmer'
    ? buildLines(
        'Equipment rental help:',
        '1. Add your tool or machine in My Equipment.',
        '2. Set daily/hourly rent, deposit, location, and availability.',
        '3. Review incoming rental requests and update their status.',
        equipmentList.length ? `Your equipment in ${city || 'the app'}: ${equipmentList.map((item) => `${item.name} (${item.availabilityStatus})`).join(', ')}.` : 'You do not have any equipment listings yet.',
      )
    : 'Equipment rental is currently built for farmer-to-farmer use. As a consumer you can use product search, nearby farmer discovery, and ordering.';
};

const buildNotificationResponse = ({ lang, snapshot }) => {
  const alerts = snapshot?.demandAlerts || [];
  if (lang === 'ta') {
    return buildLines(
      'தேவை அறிவிப்பு என்பது நுகர்வோரின் தேடல் அல்லது விருப்பப்பட்டியல் ஆர்வம் அதிகரித்ததை குறிக்கிறது.',
      'அப்படிப்பட்ட அறிவிப்பு வந்தால் கையிருப்பை புதுப்பிக்கவும், விலையை சரிபார்க்கவும், பதிவு செயலில் உள்ளதா என்பதை பார்க்கவும்.',
      alerts.length ? `சமீபத்திய அறிவிப்புகள்: ${alerts.map((item) => item.title).join(', ')}.` : 'சமீபத்திய தேவை அறிவிப்புகள் இல்லை.',
    );
  }

  return buildLines(
    'A demand alert means consumers have shown growing interest through search or wishlist activity.',
    'When you get one, check stock, price, and whether the listing is active and well-described.',
    alerts.length ? `Recent alerts: ${alerts.map((item) => item.title).join(', ')}.` : 'No recent demand alerts found.',
  );
};

const buildNearbyFarmerResponse = ({ lang, city, nearbyFarmers, langPack }) => {
  if (!nearbyFarmers.length) return langPack.noFarmerMatch(city || langPack.yourArea);
  if (lang === 'ta') {
    return buildLines(
      `${city || 'உங்கள் பகுதியில்'} அருகிலுள்ள நல்ல farmers:`,
      ...nearbyFarmers.map((farmer) => `• ${formatFarmerSuggestion(farmer, lang)}`),
      'Same-city farmers-ஐ முதலில் தேர்வு செய்தால் delivery சுலபமாக இருக்கும்.',
    );
  }

  return buildLines(
    `Top nearby farmers for ${city || 'your area'}:`,
    ...nearbyFarmers.map((farmer) => `- ${formatFarmerSuggestion(farmer, lang)}`),
    'AgroBot prioritizes same-city farmers to improve freshness and lower delivery friction.',
  );
};

const buildProductSearchResponse = ({ lang, city, products, nearbyFarmers, langPack }) => {
  if (!products.length) return langPack.noProductMatch(city || langPack.yourArea);
  if (lang === 'ta') {
    return buildLines(
      `${city || 'உங்கள் பகுதியில்'} நான் கண்ட நல்ல options:`,
      ...products.map((product) => `• ${formatProductSuggestion(product, langPack, lang)}`),
      nearbyFarmers.length ? `நல்ல மதிப்பீடு கொண்ட விவசாயிகள்: ${nearbyFarmers.slice(0, 2).map((farmer) => farmer.name).join(', ')}.` : null,
      'Search page-ல் organic filter மற்றும் location filter பயன்படுத்தினால் இன்னும் துல்லியமான results கிடைக்கும்.',
    );
  }

  return buildLines(
    `Here are strong matches near ${city || 'you'}:`,
    ...products.map((product) => `- ${formatProductSuggestion(product, langPack, lang)}`),
    nearbyFarmers.length ? `Trusted nearby farmers: ${nearbyFarmers.slice(0, 2).map((farmer) => farmer.name).join(', ')}.` : null,
    'Use search filters for organic, location, and price to narrow the list further.',
  );
};

const buildCommunicationResponse = (lang, role) => {
  if (lang === 'ta') {
    return role === 'farmer'
      ? 'Consumer-க்களுடன் chat பயன்படுத்தி order quantity, delivery timing, quality details போன்றவற்றை தெளிவுபடுத்தலாம். Equipment rental-க்கும் farmer chat பயன்படும்.'
      : 'Farmer-க்களிடம் chat மூலம் freshness, delivery, organic proof, மற்றும் quantity availability பற்றி கேட்கலாம்.';
  }
  return role === 'farmer'
    ? 'Use chat to confirm quantity, delivery timing, and quality details with consumers. It also helps for equipment rental coordination between farmers.'
    : 'Use chat to ask farmers about freshness, delivery, organic proof, and available quantity before ordering.';
};

const buildGeneralResponse = ({ langPack, role }) => role === 'farmer'
  ? langPack.fallbackFarmer
  : langPack.fallbackConsumer;

const localizeTamilChatResponse = (text = '') => {
  let output = String(text || '');

  const phraseReplacements = [
    ['Location focus:', 'இடம்:'],
    ['Farmer order flow:', 'விவசாயி ஆர்டர் நடைமுறை:'],
    ['Consumer order flow:', 'நுகர்வோர் ஆர்டர் நடைமுறை:'],
    ['Equipment rental help:', 'உபகரண வாடகை உதவி:'],
    ['To update stock:', 'ஸ்டாக்கை புதுப்பிக்கும் வழி:'],
    ['For better pricing:', 'விலை அமைக்கும் போது கவனிக்கவும்:'],
    ['Here is the fastest crop posting flow:', 'பயிரை பதிவு செய்யும் எளிய நடைமுறை:'],
    ['Recent order summary:', 'சமீபத்திய ஆர்டர் சுருக்கம்:'],
    ['Your recent order summary:', 'உங்கள் சமீபத்திய ஆர்டர் சுருக்கம்:'],
    ['Recent listings:', 'சமீபத்திய பதிவுகள்:'],
    ['Your current product prices:', 'உங்கள் தற்போதைய பொருள் விலைகள்:'],
    ['Your current products:', 'உங்கள் தற்போதைய பொருட்கள்:'],
    ['Recent alerts:', 'சமீபத்திய எச்சரிக்கைகள்:'],
    ['No recent demand alerts found.', 'சமீபத்திய டிமாண்ட் அலர்ட் இல்லை.'],
    ['No recent farmer order data found yet.', 'சமீபத்திய விவசாயி ஆர்டர் தகவல் இல்லை.'],
    ['I could not find a strong product match in', 'இதற்கான பொருள் தற்போது கிடைக்கவில்லை:'],
    ['Top nearby farmers for', 'அருகிலுள்ள நல்ல விவசாயிகள் -'],
    ['Trusted nearby farmers:', 'நம்பகமான அருகிலுள்ள விவசாயிகள்:'],
    ['Use search filters for organic, location, and price to narrow the list further.', 'மேலும் துல்லியமான முடிவுக்கு இயற்கை, இடம், விலை வடிகட்டிகளை பயன்படுத்தவும்.'],
    ['AgroBot prioritizes same-city farmers to improve freshness and lower delivery friction.', 'ஒரே நகர விவசாயிகளை முதலில் பார்க்கும்போது புதுமையும் டெலிவரியும் சிறப்பாக இருக்கும்.'],
    ['A demand alert means consumers have shown growing interest through search or wishlist activity.', 'டிமாண்ட் அலர்ட் என்பது தேடல் அல்லது விருப்பப்பட்டியல் மூலம் நுகர்வோர் ஆர்வம் அதிகரித்ததை குறிக்கும்.'],
    ['When you get one, check stock, price, and whether the listing is active and well-described.', 'அத்தகைய அலர்ட் வந்தால் ஸ்டாக், விலை, மற்றும் பதிவு செயலில் உள்ளதா என பார்க்கவும்.'],
    ['I can help with crop posting, stock updates, pricing, order flow, delivery, equipment rental, and demand alerts.', 'பயிர் பதிவு, ஸ்டாக் புதுப்பிப்பு, விலை அமைப்பு, ஆர்டர் நடைமுறை, டெலிவரி, உபகரண வாடகை, மற்றும் டிமாண்ட் அலர்ட் ஆகியவற்றில் உதவ முடியும்.'],
    ['I can help with product search, nearby farmers, organic options, trust signals, ordering, and order tracking.', 'பொருள் தேடல், அருகிலுள்ள விவசாயிகள், இயற்கை விருப்பங்கள், நம்பகத் தகவல்கள், ஆர்டர் மற்றும் ஆர்டர் கண்காணிப்பு ஆகியவற்றில் உதவ முடியும்.'],
    ['I can help with product search, nearby farmers, organic options, order help, tracking and reliable farmer suggestions.', 'பொருள் தேடல், அருகிலுள்ள விவசாயிகள், இயற்கை விருப்பங்கள், ஆர்டர் உதவி, கண்காணிப்பு மற்றும் நம்பகமான விவசாயி பரிந்துரைகளில் உதவ முடியும்.'],
    ['Stock update செய்வது:', 'ஸ்டாக்கை புதுப்பிக்கும் வழி:'],
    ['உங்கள் recent listings:', 'சமீபத்திய பதிவுகள்:'],
    ['demand உள்ள items:', 'தேவை உள்ள பொருட்கள்:'],
    ['உங்கள் current products:', 'உங்கள் தற்போதைய பொருட்கள்:'],
    ['demand அதிகமாக உள்ள crops:', 'தேவை அதிகமாக உள்ள பயிர்கள்:'],
    ['Recent demand alerts:', 'சமீபத்திய தேவை அறிவிப்புகள்:'],
    ['Farmer order flow:', 'விவசாயி ஆர்டர் நடைமுறை:'],
    ['Consumer order flow:', 'நுகர்வோர் ஆர்டர் நடைமுறை:'],
    ['Recent farmer order data', 'சமீபத்திய விவசாயி ஆர்டர் தகவல்'],
    ['உங்கள் recent orders:', 'உங்கள் சமீபத்திய ஆர்டர் சுருக்கம்:'],
    ['உங்கள் equipment:', 'உங்கள் உபகரணங்கள்:'],
    ['equipment listing இல்லை.', 'உபகரண பதிவு இல்லை.'],
    ['Demand alert என்பது consumer search அல்லது wishlist signal அதிகரித்ததை குறிக்கிறது.', 'தேவை அறிவிப்பு என்பது நுகர்வோரின் தேடல் அல்லது விருப்பப்பட்டியல் ஆர்வம் அதிகரித்ததை குறிக்கிறது.'],
    ['Recent demand alerts இல்லை.', 'சமீபத்திய தேவை அறிவிப்புகள் இல்லை.'],
    ['அருகிலுள்ள நல்ல farmers:', 'அருகிலுள்ள நல்ல விவசாயிகள்:'],
    ['நான் கண்ட நல்ல options:', 'நான் கண்ட நல்ல தேர்வுகள்:'],
    ['நல்ல rated farmers:', 'நல்ல மதிப்பீடு கொண்ட விவசாயிகள்:'],
  ];

  phraseReplacements.forEach(([from, to]) => {
    output = output.split(from).join(to);
  });

  output = output
    .replace(/\bHi! I'm AgroBot\./g, 'வணக்கம்! நான் AgroBot.')
    .replace(/\bHello ([^!]+)! I am AgroBot, your AgroPoint smart assistant for farmers and consumers\./g, 'வணக்கம் $1! நான் AgroBot. விவசாயிகளுக்கும் நுகர்வோருக்கும் உதவும் AgroPoint உதவியாளர்.')
    .replace(/\bHow to post a crop\?/g, 'பயிர் எப்படி பதிவு செய்வது?')
    .replace(/\bHow to update stock\?/g, 'ஸ்டாக்கை எப்படி புதுப்பிப்பது?')
    .replace(/\bBest price range\?/g, 'சிறந்த விலை வரம்பு என்ன?')
    .replace(/\bWhy did I get a demand alert\?/g, 'எனக்கு டிமாண்ட் அலர்ட் ஏன் வந்தது?')
    .replace(/\bEquipment rental help\b/g, 'உபகரண வாடகை உதவி')
    .replace(/\bequipment rental help\b/g, 'உபகரண வாடகை உதவி')
    .replace(/\bNearby farmers\b/g, 'அருகிலுள்ள விவசாயிகள்')
    .replace(/\bHow to order\?/g, 'ஆர்டர் செய்வது எப்படி?')
    .replace(/\bWhich farmer has good ratings\?/g, 'நல்ல மதிப்பீடு கொண்ட விவசாயி யார்?')
    .replace(/\bBest price for millets\?/g, 'கேழ்வரகு விலை எப்படி அமைப்பது?')
    .replace(/\bWhere can I get organic tomatoes\?/g, 'இயற்கை தக்காளி எங்கு கிடைக்கும்?')
    .replace(/\bSearch page\b/g, 'தேடல் பக்கம்')
    .replace(/\bMy Products\b/g, 'என் பொருட்கள்')
    .replace(/\bOrders\b/g, 'ஆர்டர்கள்')
    .replace(/\bCart\b/g, 'கார்ட்')
    .replace(/\bSidebar\b/g, 'பக்கப்பட்டி')
    .replace(/\bAdd Crop\b/g, 'பயிர் சேர்க்க')
    .replace(/\bOrganic\b/g, 'இயற்கை')
    .replace(/\borganic options\b/g, 'இயற்கை தேர்வுகள்')
    .replace(/\border help\b/g, 'ஆர்டர் உதவி')
    .replace(/\btracking\b/g, 'கண்காணிப்பு')
    .replace(/\bfarmer suggestions\b/g, 'விவசாயி பரிந்துரைகள்')
    .replace(/\bstock update\b/g, 'கையிருப்பு புதுப்பிப்பு')
    .replace(/\border flow\b/g, 'ஆர்டர் நடைமுறை')
    .replace(/\bdemand alerts?\b/g, 'தேவை அறிவிப்புகள்')
    .replace(/\bequipment rental\b/g, 'உபகரண வாடகை')
    .replace(/\bdelivery\b/g, 'டெலிவரி')
    .replace(/\bapprove\b/g, 'ஏற்கவும்')
    .replace(/\breject\b/g, 'நிராகரிக்கவும்')
    .replace(/\bmachine\b/g, 'இயந்திரம்')
    .replace(/\btool\b/g, 'கருவி')
    .replace(/\bdaily rent\b/g, 'தினசரி வாடகை')
    .replace(/\bdeposit\b/g, 'முன்பணம்')
    .replace(/\bavailability\b/g, 'கிடைப்பு')
    .replace(/\bcheckout\b/g, 'கட்டண செயல்முறை')
    .replace(/\bresults\b/g, 'முடிவுகள்')
    .replace(/\boptions\b/g, 'தேர்வுகள்')
    .replace(/\bconfirmed\b/g, 'உறுதிப்படுத்தப்பட்டது')
    .replace(/\bpending\b/g, 'நிலுவையில்')
    .replace(/\bcancelled\b/g, 'ரத்து செய்யப்பட்டது')
    .replace(/\bpacked\b/g, 'பொதி செய்யப்பட்டது')
    .replace(/\bshipped\b/g, 'அனுப்பப்பட்டது')
    .replace(/\bdelivered\b/g, 'வழங்கப்பட்டது')
    .replace(/\bavailable\b/g, 'கிடைக்கும்')
    .replace(/\bconsumer\b/g, 'நுகர்வோர்')
    .replace(/\bfarmer\b/g, 'விவசாயி')
    .replace(/\brating\b/g, 'மதிப்பீடு')
    .replace(/\bfrom\b/g, 'விவசாயி:')
    .replace(/\bin\b/g, 'இடம்:')
    .replace(/\bRs\./g, '₹');

  Object.entries(tamilValueMap).forEach(([key, value]) => {
    output = output.replace(new RegExp(`\\b${escapeRegex(key)}\\b`, 'gi'), value);
  });

  return output;
};

const createSmartResponse = async ({ user, role, query, lang }) => {
  const city = user.location?.city || '';
  const langPack = getLanguagePack(lang);
  const intent = getIntent(query);
  const [demandProducts, nearbyFarmers, farmerSnapshot, consumerSnapshot, searchedProducts] = await Promise.all([
    pickTopDemandProducts(city),
    getNearbyFarmerSuggestions(user),
    role === 'farmer' ? getFarmerSnapshot(user._id) : Promise.resolve(null),
    role === 'consumer' ? getConsumerSnapshot(user._id) : Promise.resolve(null),
    findSuggestedProducts({
      query,
      city,
      organicOnly: /(organic|இயற்கை)/i.test(query),
    }),
  ]);

  const snapshot = role === 'farmer' ? farmerSnapshot : consumerSnapshot;
  const responseMap = {
    greeting: buildGreeting({ langPack, user, role, city, lang }),
    crop_listing: buildCropListingResponse({ lang, role, snapshot }),
    stock_update: buildStockResponse({ lang, snapshot }),
    pricing: buildPricingResponse({ lang, demandProducts, snapshot, city }),
    organic: buildProductSearchResponse({ lang, city, products: searchedProducts, nearbyFarmers, langPack }),
    market_demand: buildDemandResponse({ lang, role, city, demandProducts, snapshot: farmerSnapshot }),
    orders: buildOrdersResponse({ lang, role, snapshot }),
    equipment: buildEquipmentResponse({ lang, role, city, snapshot: farmerSnapshot }),
    notifications: buildNotificationResponse({ lang, snapshot: farmerSnapshot }),
    nearby_farmers: buildNearbyFarmerResponse({ lang, city, nearbyFarmers, langPack }),
    product_search: buildProductSearchResponse({ lang, city, products: searchedProducts, nearbyFarmers, langPack }),
    communication: buildCommunicationResponse(lang, role),
    general: buildGeneralResponse({ langPack, role }),
  };

  const rawResponse = responseMap[intent] || responseMap.general;
  const rawQuickReplies = langPack.quickReplies[role] || [];

  return {
    intent,
    response: lang === 'ta' ? localizeTamilChatResponse(rawResponse) : rawResponse,
    quickReplies: lang === 'ta'
      ? rawQuickReplies.map((reply) => localizeTamilChatResponse(reply))
      : rawQuickReplies,
  };
};

exports.getAll = async (userId) => {
  const history = await Chatbot.find({ userId })
    .sort({ createdAt: -1 })
    .limit(MAX_HISTORY)
    .lean();

  return history.reverse().map((entry) => ({
    id: entry._id,
    chatbotId: entry.chatbotId,
    userId: entry.userId,
    role: entry.role,
    query: entry.query,
    response: entry.response,
    lang: entry.lang,
    intent: entry.intent || 'general',
    quickReplies: entry.quickReplies || [],
    timestamp: entry.createdAt,
  }));
};

exports.getById = async (id) => {
  const entry = await Chatbot.findOne({ $or: [{ _id: id }, { chatbotId: id }] }).lean();
  if (!entry) throw Object.assign(new Error('Chat history not found'), { statusCode: 404 });
  return entry;
};

exports.create = async (userId, data = {}) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  const query = String(data.query || '').trim();
  if (!query) throw Object.assign(new Error('Query is required'), { statusCode: 400 });

  const role = data.role === 'farmer' || data.role === 'consumer'
    ? data.role
    : (user.activeRole || 'consumer');
  const lang = detectLanguage(query, data.lang || user.preferredLanguage);
  const smartReply = await createSmartResponse({ user, role, query, lang });

  const entry = await Chatbot.create({
    userId,
    role,
    query,
    response: smartReply.response,
    lang,
    intent: smartReply.intent,
    quickReplies: smartReply.quickReplies,
  });

  const totalEntries = await Chatbot.countDocuments({ userId });
  if (totalEntries > MAX_HISTORY) {
    const oldEntries = await Chatbot.find({ userId })
      .sort({ createdAt: 1 })
      .limit(totalEntries - MAX_HISTORY)
      .select('_id');
    if (oldEntries.length) {
      await Chatbot.deleteMany({ _id: { $in: oldEntries.map((item) => item._id) } });
    }
  }

  return {
    id: entry._id,
    chatbotId: entry.chatbotId,
    userId,
    role,
    query,
    response: smartReply.response,
    lang,
    intent: smartReply.intent,
    quickReplies: smartReply.quickReplies,
    timestamp: entry.createdAt,
  };
};

exports.update = async (id, userId, data) => {
  const entry = await Chatbot.findOneAndUpdate(
    { $or: [{ _id: id }, { chatbotId: id }], userId },
    data,
    { new: true, runValidators: true },
  );
  if (!entry) throw Object.assign(new Error('Chat history not found'), { statusCode: 404 });
  return entry;
};

exports.remove = async (id, userId) => {
  if (!id || id === 'all') {
    await Chatbot.deleteMany({ userId });
    return;
  }
  await Chatbot.findOneAndDelete({ $or: [{ _id: id }, { chatbotId: id }], userId });
};
