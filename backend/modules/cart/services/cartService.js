/**
 * AgroPoint – Cart Service
 * TODO: Implement business logic
 */
const Cart = require('../../../../database/models/Cart');
const Product = require('../../../../database/models/Product');
const User = require('../../../../database/models/User');

const calculateTotal = (items) => items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

const sanitizeCart = (cart) => ({
  ...cart.toObject(),
  items: cart.items.map((item) => ({
    ...item.toObject(),
    productId: String(item.productId),
    farmerId: String(item.farmerId),
  })),
});

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ userId });
  if (!cart) cart = await Cart.create({ userId, items: [], totalAmount: 0 });
  return cart;
};

exports.getAll = async (userId) => {
  const cart = await getOrCreateCart(userId);
  return sanitizeCart(cart).items;
};

exports.getById = async (id) => {
  const cart = await Cart.findById(id);
  if (!cart) throw Object.assign(new Error('Cart not found'), { statusCode: 404 });
  return sanitizeCart(cart);
};

exports.create = async (userId, { productId, quantity = 1 }) => {
  const product = await Product.findById(productId).populate('farmerId', 'name');
  if (!product || !product.isActive) {
    throw Object.assign(new Error('Product not found'), { statusCode: 404 });
  }
  const requestedQty = Number(quantity) || 1;
  if (requestedQty < 1) {
    throw Object.assign(new Error('Quantity must be at least 1'), { statusCode: 400 });
  }
  if (product.stock < requestedQty) {
    throw Object.assign(new Error('Requested quantity is not available'), { statusCode: 400 });
  }

  const cart = await getOrCreateCart(userId);
  const existing = cart.items.find((item) => String(item.productId) === String(productId));

  if (existing) {
    const newQty = existing.quantity + requestedQty;
    if (newQty > product.stock) {
      throw Object.assign(new Error('Requested quantity exceeds stock'), { statusCode: 400 });
    }
    existing.quantity = newQty;
    existing.maxStock = product.stock;
  } else {
    const farmerId = product.farmerId?._id || product.farmerId;
    const farmerName = product.farmerId?.name || 'Farmer';
    cart.items.push({
      productId: product._id,
      farmerId,
      farmerName,
      name: product.name,
      price: product.price,
      unit: product.unit,
      quantity: requestedQty,
      isOrganic: product.isOrganic,
      maxStock: product.stock,
    });
  }

  cart.totalAmount = calculateTotal(cart.items);
  cart.updatedAt = new Date();
  await cart.save();
  return sanitizeCart(cart).items;
};

exports.update = async (productId, userId, { quantity }) => {
  const cart = await getOrCreateCart(userId);
  const item = cart.items.find((entry) => String(entry.productId) === String(productId));
  if (!item) throw Object.assign(new Error('Cart item not found'), { statusCode: 404 });

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw Object.assign(new Error('Product not found'), { statusCode: 404 });
  }

  const nextQuantity = Number(quantity);
  if (!Number.isFinite(nextQuantity) || nextQuantity < 1) {
    throw Object.assign(new Error('Quantity must be at least 1'), { statusCode: 400 });
  }
  if (nextQuantity > product.stock) {
    throw Object.assign(new Error('Requested quantity exceeds stock'), { statusCode: 400 });
  }

  item.quantity = nextQuantity;
  item.maxStock = product.stock;
  cart.totalAmount = calculateTotal(cart.items);
  cart.updatedAt = new Date();
  await cart.save();
  return sanitizeCart(cart).items;
};

exports.remove = async (productId, userId) => {
  const cart = await getOrCreateCart(userId);
  const initialCount = cart.items.length;
  cart.items = cart.items.filter((item) => String(item.productId) !== String(productId));
  if (cart.items.length === initialCount) {
    throw Object.assign(new Error('Cart item not found'), { statusCode: 404 });
  }
  cart.totalAmount = calculateTotal(cart.items);
  cart.updatedAt = new Date();
  await cart.save();
};
