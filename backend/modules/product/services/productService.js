/**
 * AgroPoint - Product Service
 */
const Product = require('../../../../database/models/Product');
const User = require('../../../../database/models/User');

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
  brinjal: 'கத்திரிக்காய்',
  'கத்திரிக்காய்': 'brinjal',
  mango: 'மாம்பழம்',
  'மாம்பழம்': 'mango',
  banana: 'வாழைப்பழம்',
  'வாழைப்பழம்': 'banana',
  wheat: 'கோதுமை',
  'கோதுமை': 'wheat',
};

const buildLocalizedProductFields = (name = '') => {
  const normalizedName = String(name || '').trim().toLowerCase();
  const tamilName = cropDictionary[normalizedName] || '';
  const searchTags = normalizedName ? [normalizedName] : [];

  if (tamilName) searchTags.push(tamilName);

  return {
    nameTa: tamilName,
    searchTags,
  };
};

exports.createProduct = async (farmerId, data) => {
  const localizedFields = buildLocalizedProductFields(data.name);
  data.searchTags = localizedFields.searchTags;
  data.nameTa = localizedFields.nameTa;

  const farmer = await User.findById(farmerId);
  if (farmer) data.location = farmer.location;

  return Product.create({ ...data, farmerId });
};

exports.getMyProducts = (farmerId) => Product.find({ farmerId, isActive: true });

exports.getProductFeed = async (user, query) => {
  const filter = { isActive: true, stock: { $gt: 0 } };
  if (query.category) filter.category = query.category;
  if (query.organic) filter.isOrganic = true;
  const products = await Product.find(filter).populate('farmerId', 'name location').limit(50);
  return products.map((product) => ({
    ...product.toObject(),
    farmerName: product.farmerId?.name || 'Farmer',
    farmerRating: product.rating || 0,
    totalReviews: product.totalReviews || 0,
    distance: user?.location?.city && product.location?.city && user.location.city.toLowerCase() === product.location.city.toLowerCase() ? 8 : 24,
  }));
};

exports.getProductById = async (id) => {
  const p = await Product.findById(id).populate('farmerId', 'name location rating yearsOfExperience');
  if (!p) throw Object.assign(new Error('Product not found'), { statusCode: 404 });
  return p;
};

exports.updateProduct = async (id, farmerId, data) => {
  if (typeof data.name === 'string' && data.name.trim()) {
    const localizedFields = buildLocalizedProductFields(data.name);
    data.nameTa = localizedFields.nameTa;
    data.searchTags = localizedFields.searchTags;
  }

  const p = await Product.findOneAndUpdate({ _id: id, farmerId }, data, { new: true, runValidators: true });
  if (!p) throw Object.assign(new Error('Product not found or access denied'), { statusCode: 404 });
  return p;
};

exports.deleteProduct = async (id, farmerId) => {
  const p = await Product.findOneAndUpdate({ _id: id, farmerId }, { isActive: false });
  if (!p) throw Object.assign(new Error('Product not found or access denied'), { statusCode: 404 });
};

exports.searchProducts = async ({ q, lat, lng }) => {
  if (!q) return Product.find({ isActive: true, stock: { $gt: 0 } }).limit(20);
  const altQuery = cropDictionary[q.toLowerCase()] || q;
  const products = await Product.find({
    isActive: true, stock: { $gt: 0 },
    $or: [
      { name: { $regex: q, $options: 'i' } },
      { nameTa: { $regex: q, $options: 'i' } },
      { searchTags: { $in: [q.toLowerCase(), altQuery.toLowerCase()] } },
    ],
  }).populate('farmerId', 'name location').limit(30);

  return products.map((product) => ({
    ...product.toObject(),
    farmerName: product.farmerId?.name || 'Farmer',
    farmerRating: product.rating || 0,
    totalReviews: product.totalReviews || 0,
  }));
};
