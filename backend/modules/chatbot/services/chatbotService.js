/**
 * AgroPoint – Chatbot Service
 * TODO: Implement business logic
 */
const User = require('../../../../database/models/User');
const Product = require('../../../../database/models/Product');
const Farmer = require('../../../../database/models/Farmer');

const historyStore = new Map();

const tamilCropMap = {
  tomato: 'தக்காளி',
  paddy: 'நெல்',
  millets: 'கேழ்வரகு',
  onion: 'வெங்காயம்',
  banana: 'வாழைப்பழம்',
};

const detectLanguage = (text = '', lang, preferredLanguage) => {
  if (lang) return lang;
  if (preferredLanguage) return preferredLanguage;
  return /[\u0B80-\u0BFF]/.test(text) ? 'ta' : 'en';
};

const pickTopDemandProducts = async (city) => {
  const products = await Product.find({
    isActive: true,
    ...(city ? { 'location.city': new RegExp(`^${city}$`, 'i') } : {}),
  }).sort({ stock: 1, totalSales: -1 }).limit(5);
  return products;
};

const getNearbyFarmerSuggestions = async (user) => {
  const farmers = await Farmer.find().populate('userId');
  return farmers
    .filter((farmer) => farmer.userId && String(farmer.userId._id) !== String(user._id))
    .map((farmer) => ({
      name: farmer.userId.name,
      city: farmer.userId.location?.city || '',
      farmType: farmer.farmType || 'mixed',
      rating: farmer.rating || 0,
      nearby: user.location?.city && farmer.userId.location?.city &&
        user.location.city.toLowerCase() === farmer.userId.location.city.toLowerCase(),
    }))
    .sort((a, b) => Number(b.nearby) - Number(a.nearby) || b.rating - a.rating)
    .slice(0, 3);
};

const enResponse = ({ role, query, user, demandProducts, nearbyFarmers }) => {
  const text = query.toLowerCase();
  const city = user.location?.city || 'your area';

  if (/(hello|hi|hey|start)/.test(text)) {
    return `Hello ${user.name || ''}! I can help with crop listing, orders, nearby farmers, demand alerts, multilingual search, and equipment guidance.`;
  }

  if (/(register|signup|sign up)/.test(text)) {
    return 'New users can register as Farmer or Consumer on the register page. If an account has both roles, the role selection page appears after login.';
  }

  if (/(list|add).*(crop|product)|crop listing/.test(text)) {
    return role === 'farmer'
      ? 'To list crops, open Add Crop from the sidebar, fill the crop details, set stock and price, and enable the organic toggle if needed.'
      : 'Farmers can add crops from the Add Crop page with price, stock, organic status, and description.';
  }

  if (/(organic)/.test(text)) {
    return role === 'farmer'
      ? 'Use the Organic toggle while adding a crop. That helps your listing appear in organic filters and shows the organic badge.'
      : 'Use the organic filter in product feed or search to find organic crops more quickly.';
  }

  if (/(order|checkout|cart)/.test(text)) {
    return role === 'consumer'
      ? 'Consumers can add products from multiple farmers into one cart, update quantities, and place the order from checkout.'
      : 'Farmers can review recent orders, then confirm, pack, ship, or deliver them from the orders flow.';
  }

  if (/(equipment|rental)/.test(text)) {
    return 'Equipment rental is designed for farmer-to-farmer use. Farmers can post available equipment, browse listings, and manage rental requests.';
  }

  if (/(nearby|location|farmer near me)/.test(text)) {
    if (!nearbyFarmers.length) return `I could not find nearby farmer suggestions for ${city} yet. Add more farmer profiles with location data to improve this.`;
    const summary = nearbyFarmers.map((farmer) => `${farmer.name} (${farmer.city || 'unknown city'}, ${farmer.farmType})`).join(', ');
    return `Nearby farmer suggestions for ${city}: ${summary}. The app prioritizes same-city farmers first to reduce delivery cost.`;
  }

  if (/(demand|trending|what should i sell|best crop)/.test(text)) {
    if (!demandProducts.length) return `I do not have enough demand data for ${city} yet.`;
    const summary = demandProducts.map((product) => product.name).join(', ');
    return role === 'farmer'
      ? `Current demand signals near ${city} suggest focusing on: ${summary}. These items have lower visible stock or stronger marketplace movement.`
      : `Trending crops near ${city} right now include: ${summary}. You may find better availability from nearby farmers first.`;
  }

  if (/(tamil|english|multilingual|language|தமிழ்)/.test(text)) {
    return 'AgroBot supports both English and Tamil. You can search crops like "Tomato" or "தக்காளி" and use the language selector in the chatbot.';
  }

  if (/(chat|message)/.test(text)) {
    return role === 'consumer'
      ? 'Consumers can use chat to ask farmers about quality, price, and delivery before placing an order.'
      : 'Farmers can chat with consumers for order clarification and with other farmers for equipment or resource sharing.';
  }

  return role === 'farmer'
    ? 'I can help with crop listing, organic setup, order flow, rental guidance, demand alerts, nearby market suggestions, and multilingual assistance.'
    : 'I can help with search, nearby farmers, cart, checkout, organic products, order help, and multilingual suggestions.';
};

const taResponse = ({ role, query, user, demandProducts, nearbyFarmers }) => {
  const text = query.toLowerCase();
  const city = user.location?.city || 'உங்கள் பகுதி';

  if (/(வணக்கம்|ஹலோ|hello|hi)/.test(text)) {
    return `வணக்கம் ${user.name || ''}! பயிர் பதிவு, ஆர்டர், அருகிலுள்ள விவசாயிகள், தேவை அறிவிப்பு, தமிழ் மற்றும் ஆங்கில தேடல் ஆகியவற்றில் உதவ முடியும்.`;
  }

  if (/(பதிவு|register|signup)/.test(text)) {
    return 'புதிய பயனர் Farmer அல்லது Consumer ஆக பதிவு செய்யலாம். ஒரே கணக்கில் இரண்டு role இருந்தால் login பிறகு role selection வரும்.';
  }

  if (/(பயிர்|crop|product).*(சேர்|list|add)|பயிர் பதிவு/.test(text)) {
    return role === 'farmer'
      ? 'பயிரை சேர்க்க Add Crop பக்கத்திற்கு சென்று பெயர், வகை, விலை, stock மற்றும் organic toggle ஐ நிரப்பவும்.'
      : 'விவசாயி Add Crop பக்கத்தில் பயிர், விலை, stock, organic நிலை ஆகியவற்றைச் சேர்க்க முடியும்.';
  }

  if (/(இயற்கை|organic)/.test(text)) {
    return role === 'farmer'
      ? 'பயிர் சேர்க்கும் போது Organic toggle ஐ on செய்யுங்கள். அப்போது organic badge தெரியும்.'
      : 'Organic filter ஐ பயன்படுத்தி இயற்கை பயிர்களை எளிதாக தேடலாம்.';
  }

  if (/(ஆர்டர்|cart|checkout)/.test(text)) {
    return role === 'consumer'
      ? 'Consumer பல விவசாயிகளின் பொருட்களை ஒரே cart இல் சேர்த்து checkout செய்யலாம்.'
      : 'Farmer recent orders ஐ பார்த்து confirm, packed, shipped, delivered என update செய்யலாம்.';
  }

  if (/(அருகில்|nearby|location)/.test(text)) {
    if (!nearbyFarmers.length) return `${city} பகுதியில் அருகிலுள்ள விவசாயி விவரம் இன்னும் போதவில்லை.`;
    const summary = nearbyFarmers.map((farmer) => `${farmer.name} (${farmer.city || 'இடம் இல்லை'})`).join(', ');
    return `${city} அருகிலுள்ள விவசாயி பரிந்துரைகள்: ${summary}. ஒரே நகர விவசாயிகள் முதலில் காட்டப்படுவார்கள்.`;
  }

  if (/(தேவை|demand|trending|sell)/.test(text)) {
    if (!demandProducts.length) return `${city} பகுதியில் தேவை தகவல் இன்னும் குறைவாக உள்ளது.`;
    const summary = demandProducts.map((product) => tamilCropMap[product.name.toLowerCase()] || product.name).join(', ');
    return role === 'farmer'
      ? `${city} பகுதியில் அதிக தேவை இருக்கக்கூடிய பயிர்கள்: ${summary}. இவற்றின் stock குறைவாக உள்ளதால் update செய்வது நல்லது.`
      : `${city} பகுதியில் இப்போது trend ஆகும் பயிர்கள்: ${summary}. அருகிலுள்ள விவசாயிகளிடம் முதலில் பாருங்கள்.`;
  }

  if (/(தமிழ்|english|language)/.test(text)) {
    return 'AgroBot தமிழ் மற்றும் ஆங்கிலத்தில் உதவும். Tomato அல்லது தக்காளி என்று தேடினாலும் பொருந்தும்.';
  }

  return role === 'farmer'
    ? 'பயிர் பதிவு, organic அமைப்பு, order flow, rental guidance, demand alerts, அருகிலுள்ள சந்தை பரிந்துரை ஆகியவற்றில் உதவ முடியும்.'
    : 'தேடல், அருகிலுள்ள விவசாயிகள், cart, checkout, organic பொருட்கள், order உதவி ஆகியவற்றில் உதவ முடியும்.';
};

exports.getAll = async (userId) => historyStore.get(String(userId)) || [];

exports.getById = async (id) => ({ id });

exports.create = async (userId, data) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  const lang = detectLanguage(data.query, data.lang, user.preferredLanguage);
  const role = data.role || user.activeRole || 'consumer';
  const demandProducts = await pickTopDemandProducts(user.location?.city);
  const nearbyFarmers = await getNearbyFarmerSuggestions(user);
  const response = lang === 'ta'
    ? taResponse({ role, query: data.query || '', user, demandProducts, nearbyFarmers })
    : enResponse({ role, query: data.query || '', user, demandProducts, nearbyFarmers });

  const entry = {
    userId,
    role,
    query: data.query || '',
    response,
    lang,
    timestamp: new Date().toISOString(),
  };

  const history = historyStore.get(String(userId)) || [];
  history.push(entry);
  historyStore.set(String(userId), history.slice(-20));
  return entry;
};

exports.update = async (id, userId, data) => ({ id, userId, ...data });

exports.remove = async (id, userId) => {
  historyStore.delete(String(userId));
};
