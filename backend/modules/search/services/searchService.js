const Product = require('../../../../database/models/Product');
const notificationService = require('../../notification/services/notificationService');

const cropDictionary = {
  tomato: 'தக்காளி',
  'தக்காளி': 'tomato',
  paddy: 'நெல்',
  'நெல்': 'paddy',
  millets: 'கேழ்வரகு',
  millet: 'கேழ்வரகு',
  'கேழ்வரகு': 'millets',
  onion: 'வெங்காயம்',
  'வெங்காயம்': 'onion',
  potato: 'உருளைக்கிழங்கு',
  'உருளைக்கிழங்கு': 'potato',
  mango: 'மாம்பழம்',
  'மாம்பழம்': 'mango',
  banana: 'வாழைப்பழம்',
  'வாழைப்பழம்': 'banana',
  organic: 'organic',
};

const escapeRegex = (value = '') => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const tokenize = (value = '') =>
  String(value)
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);

const searchProducts = async ({ q, productId }) => {
  if (productId) {
    const product = await Product.findById(productId).populate('farmerId', 'name location');
    return product ? [product] : [];
  }

  const filter = { isActive: true, stock: { $gt: 0 } };
  if (q) {
    const normalizedQuery = String(q).trim().toLowerCase();
    const tokens = tokenize(q);
    const translatedTokens = tokens.map((token) => cropDictionary[token]).filter(Boolean);
    const regexParts = [...new Set([normalizedQuery, ...tokens, ...translatedTokens])].filter(Boolean);
    const regexes = regexParts.map((part) => new RegExp(escapeRegex(part), 'i'));
    const tagTerms = [...new Set([normalizedQuery, ...tokens, ...translatedTokens])];

    filter.$or = [
      { name: { $in: regexes } },
      { nameTa: { $in: regexes } },
      { searchTags: { $in: tagTerms } },
      { description: { $in: regexes } },
      { category: { $in: tagTerms } },
    ];
  }
  return Product.find(filter)
    .populate('farmerId', 'name location rating')
    .sort({ isOrganic: -1, totalSales: -1, rating: -1, createdAt: -1 })
    .limit(30);
};

exports.getAll = async (userId, query) => {
  const results = await searchProducts(query);

  if (query?.q) {
    try {
      await notificationService.recordDemandSignal(userId, {
        signalType: 'search',
        queryText: query.q,
        source: 'search_page',
      });
    } catch (_) {
      // Search results should still load even if demand tracking fails.
    }
  }

  return results;
};
exports.getById = async (id) => Product.findById(id).populate('farmerId', 'name location rating');
exports.create = async (userId, data) => ({ userId, ...data });
exports.update = async (id, userId, data) => ({ id, userId, ...data });
exports.remove = async () => {};
