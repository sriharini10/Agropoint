/**
 * AgroPoint - Analytics Service
 */
const Order = require('../../../../database/models/Order');
const Product = require('../../../../database/models/Product');
const Farmer = require('../../../../database/models/Farmer');
const DemandSignal = require('../../../../database/models/DemandSignal');

const CATEGORY_COST_RATIO = {
  grains: 0.63,
  vegetables: 0.57,
  fruits: 0.54,
  dairy: 0.7,
  pulses: 0.6,
  spices: 0.5,
  others: 0.6,
};

const MONTHS_TO_REPORT = 12;
const DEMAND_WINDOW_DAYS = 60;

const roundCurrency = (value = 0) => Number(Number(value || 0).toFixed(2));

const normalizeText = (value = '') =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const getMonthKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

const buildMonthBuckets = () => {
  const now = new Date();
  const months = [];

  for (let offset = MONTHS_TO_REPORT - 1; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    months.push({
      key: getMonthKey(date),
      label: date.toLocaleString('default', { month: 'short' }),
      fullLabel: date.toLocaleString('default', { month: 'short', year: 'numeric' }),
      revenue: 0,
      profit: 0,
      orders: 0,
      unitsSold: 0,
    });
  }

  return months;
};

const getEstimatedCostRatio = (item = {}, productMeta = {}) => {
  const category = item.category || productMeta.category || 'others';
  let ratio = CATEGORY_COST_RATIO[category] ?? CATEGORY_COST_RATIO.others;

  if (item.isOrganic || productMeta.isOrganic) {
    ratio = Math.min(ratio + 0.05, 0.85);
  }

  return ratio;
};

const getCostPrice = (value) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric >= 0 ? numeric : null;
};

const getItemRevenue = (item = {}) => roundCurrency(Number(item.subtotal) || (Number(item.price) || 0) * (Number(item.quantity) || 0));

const getItemCostBreakdown = (item = {}, productMeta = {}) => {
  const quantity = Number(item.quantity) || 0;
  const revenue = getItemRevenue(item);
  const costPrice = getCostPrice(item.costPrice) ?? getCostPrice(productMeta.costPrice);

  if (costPrice !== null) {
    return {
      cost: roundCurrency(costPrice * quantity),
      method: 'actual',
    };
  }

  return {
    cost: roundCurrency(revenue * getEstimatedCostRatio(item, productMeta)),
    method: 'estimated',
  };
};

async function getBaseAnalyticsData(farmerId) {
  const [farmer, products, allOrders, deliveredOrders] = await Promise.all([
    Farmer.findOne({ userId: farmerId }),
    Product.find({ farmerId, isActive: true }).select('name nameTa category isOrganic costPrice'),
    Order.find({ 'items.farmerId': farmerId }).select('items status createdAt').sort({ createdAt: -1 }),
    Order.find({ 'items.farmerId': farmerId, status: 'delivered' }).select('items status createdAt').sort({ createdAt: -1 }),
  ]);

  const productMap = new Map(
    products.map((product) => [
      String(product._id),
      {
        name: product.name,
        nameTa: product.nameTa || '',
        category: product.category,
        isOrganic: !!product.isOrganic,
        costPrice: getCostPrice(product.costPrice),
      },
    ]),
  );

  return { farmer, products, productMap, allOrders, deliveredOrders };
}

function getFarmerItems(order, farmerId) {
  return (order.items || []).filter((item) => String(item.farmerId) === String(farmerId));
}

async function buildStats(farmerId) {
  const { farmer, products, productMap, allOrders, deliveredOrders } = await getBaseAnalyticsData(farmerId);

  const bestSellingMap = new Map();
  let totalRevenue = 0;
  let totalProfit = 0;
  let totalUnitsSold = 0;
  let actualProfitItems = 0;
  let estimatedProfitItems = 0;
  let monthlyIncome = 0;

  deliveredOrders.forEach((order) => {
    const farmerItems = getFarmerItems(order, farmerId);
    const isCurrentMonth = getMonthKey(new Date(order.createdAt)) === getMonthKey(new Date());

    farmerItems.forEach((item) => {
      const meta = productMap.get(String(item.productId)) || {};
      const revenue = getItemRevenue(item);
      const quantity = Number(item.quantity) || 0;
      const costBreakdown = getItemCostBreakdown(item, meta);
      const profit = roundCurrency(revenue - costBreakdown.cost);
      const cropName = item.name || meta.name || 'Unknown Crop';
      const cropNameTa = item.nameTa || meta.nameTa || '';
      const normalizedName = normalizeText(cropName);

      totalRevenue += revenue;
      totalProfit += profit;
      totalUnitsSold += quantity;
      if (isCurrentMonth) monthlyIncome += revenue;

      if (costBreakdown.method === 'actual') actualProfitItems += 1;
      else estimatedProfitItems += 1;

      if (!bestSellingMap.has(normalizedName)) {
        bestSellingMap.set(normalizedName, {
          cropName,
          cropNameTa,
          quantity: 0,
          revenue: 0,
          isOrganic: !!(item.isOrganic || meta.isOrganic),
        });
      }

      const bestSelling = bestSellingMap.get(normalizedName);
      bestSelling.quantity += quantity;
      bestSelling.revenue += revenue;
    });
  });

  const bestSellingCrop = [...bestSellingMap.values()]
    .sort((a, b) => (b.quantity - a.quantity) || (b.revenue - a.revenue))[0] || null;

  const totalOrders = allOrders.filter((order) => order.status !== 'cancelled' && getFarmerItems(order, farmerId).length).length;
  const deliveredCount = deliveredOrders.filter((order) => getFarmerItems(order, farmerId).length).length;
  const profitMethod = estimatedProfitItems && actualProfitItems ? 'mixed' : actualProfitItems ? 'actual' : 'estimated';

  return {
    totalRevenue: roundCurrency(totalRevenue),
    totalProfit: roundCurrency(totalProfit),
    monthlyIncome: roundCurrency(monthlyIncome),
    totalOrders,
    deliveredOrders: deliveredCount,
    productsListed: products.length,
    organicCount: products.filter((product) => product.isOrganic).length,
    totalUnitsSold: roundCurrency(totalUnitsSold),
    bestSellingCrop: bestSellingCrop ? { ...bestSellingCrop, revenue: roundCurrency(bestSellingCrop.revenue) } : null,
    profitLabel: profitMethod === 'actual' ? 'Total Profit' : 'Estimated Profit',
    profitDescription: profitMethod === 'actual'
      ? 'Calculated from product cost price records.'
      : profitMethod === 'mixed'
        ? 'Combined actual and estimated profit based on category cost ratios.'
        : 'Estimated using category-based production cost ratios because cost price is not stored for every crop yet.',
    profitMethod,
    experienceStars: farmer?.experienceStars || 1,
  };
}

exports.getFarmerStats = async (farmerId) => buildStats(farmerId);

exports.getMonthlyRevenue = async (farmerId) => {
  const { deliveredOrders, productMap } = await getBaseAnalyticsData(farmerId);
  const buckets = buildMonthBuckets();
  const monthMap = new Map(buckets.map((bucket) => [bucket.key, bucket]));

  deliveredOrders.forEach((order) => {
    const bucket = monthMap.get(getMonthKey(new Date(order.createdAt)));
    if (!bucket) return;

    const farmerItems = getFarmerItems(order, farmerId);
    let orderRevenue = 0;
    let orderProfit = 0;
    let unitsSold = 0;

    farmerItems.forEach((item) => {
      const meta = productMap.get(String(item.productId)) || {};
      const revenue = getItemRevenue(item);
      const costBreakdown = getItemCostBreakdown(item, meta);
      orderRevenue += revenue;
      orderProfit += roundCurrency(revenue - costBreakdown.cost);
      unitsSold += Number(item.quantity) || 0;
    });

    bucket.revenue += orderRevenue;
    bucket.profit += orderProfit;
    bucket.orders += farmerItems.length ? 1 : 0;
    bucket.unitsSold += unitsSold;
  });

  return buckets.map((bucket) => ({
    ...bucket,
    revenue: roundCurrency(bucket.revenue),
    profit: roundCurrency(bucket.profit),
    unitsSold: roundCurrency(bucket.unitsSold),
  }));
};

exports.getCategoryDistribution = async (farmerId) => {
  const { deliveredOrders, products } = await getBaseAnalyticsData(farmerId);
  const categoryMap = new Map();

  deliveredOrders.forEach((order) => {
    getFarmerItems(order, farmerId).forEach((item) => {
      const category = item.category || 'others';
      if (!categoryMap.has(category)) {
        categoryMap.set(category, { category, count: 0, quantity: 0, revenue: 0, orders: 0 });
      }
      const entry = categoryMap.get(category);
      entry.count += 1;
      entry.quantity += Number(item.quantity) || 0;
      entry.revenue += getItemRevenue(item);
      entry.orders += 1;
    });
  });

  if (!categoryMap.size) {
    products.forEach((product) => {
      if (!categoryMap.has(product.category)) {
        categoryMap.set(product.category, { category: product.category, count: 1, quantity: 1, revenue: 0, orders: 0 });
      } else {
        categoryMap.get(product.category).count += 1;
        categoryMap.get(product.category).quantity += 1;
      }
    });
  }

  return [...categoryMap.values()]
    .map((item) => ({ ...item, revenue: roundCurrency(item.revenue) }))
    .sort((a, b) => b.revenue - a.revenue || b.quantity - a.quantity);
};

exports.getSalesMix = async (farmerId) => {
  const { deliveredOrders, productMap } = await getBaseAnalyticsData(farmerId);
  const mix = {
    organic: { revenue: 0, profit: 0, quantity: 0, orders: 0 },
    nonOrganic: { revenue: 0, profit: 0, quantity: 0, orders: 0 },
  };

  deliveredOrders.forEach((order) => {
    const farmerItems = getFarmerItems(order, farmerId);
    let hasOrganic = false;
    let hasNonOrganic = false;

    farmerItems.forEach((item) => {
      const meta = productMap.get(String(item.productId)) || {};
      const revenue = getItemRevenue(item);
      const costBreakdown = getItemCostBreakdown(item, meta);
      const target = item.isOrganic || meta.isOrganic ? mix.organic : mix.nonOrganic;

      target.revenue += revenue;
      target.profit += roundCurrency(revenue - costBreakdown.cost);
      target.quantity += Number(item.quantity) || 0;

      if (item.isOrganic || meta.isOrganic) hasOrganic = true;
      else hasNonOrganic = true;
    });

    if (hasOrganic) mix.organic.orders += 1;
    if (hasNonOrganic) mix.nonOrganic.orders += 1;
  });

  return {
    organic: {
      revenue: roundCurrency(mix.organic.revenue),
      profit: roundCurrency(mix.organic.profit),
      quantity: roundCurrency(mix.organic.quantity),
      orders: mix.organic.orders,
    },
    nonOrganic: {
      revenue: roundCurrency(mix.nonOrganic.revenue),
      profit: roundCurrency(mix.nonOrganic.profit),
      quantity: roundCurrency(mix.nonOrganic.quantity),
      orders: mix.nonOrganic.orders,
    },
  };
};

exports.getDemandTrends = async (farmerId) => {
  const products = await Product.find({ farmerId, isActive: true }).select('_id name nameTa');
  if (!products.length) return [];

  const demandWindowStart = new Date(Date.now() - DEMAND_WINDOW_DAYS * 24 * 60 * 60 * 1000);
  const productIds = products.map((product) => product._id);
  const productNames = products.flatMap((product) => [product.name, product.nameTa]).filter(Boolean).map(normalizeText);

  const signals = await DemandSignal.find({
    createdAt: { $gte: demandWindowStart },
    $or: [
      { productId: { $in: productIds } },
      { normalizedCrop: { $in: productNames } },
    ],
  }).select('cropName normalizedCrop signalType isOrganic createdAt');

  const localizedProductNames = new Map();
  products.forEach((product) => {
    const english = normalizeText(product.name || '');
    const tamil = normalizeText(product.nameTa || '');
    if (english) localizedProductNames.set(english, { cropName: product.name, cropNameTa: product.nameTa || '' });
    if (tamil) localizedProductNames.set(tamil, { cropName: product.name, cropNameTa: product.nameTa || '' });
  });

  const trendMap = new Map();

  signals.forEach((signal) => {
    const key = normalizeText(signal.cropName || signal.normalizedCrop);
    if (!key) return;

    if (!trendMap.has(key)) {
      const localized = localizedProductNames.get(key) || {};
      trendMap.set(key, {
        cropName: localized.cropName || signal.cropName || signal.normalizedCrop,
        cropNameTa: localized.cropNameTa || '',
        searches: 0,
        wishlists: 0,
        totalSignals: 0,
        isOrganic: !!signal.isOrganic,
        lastSeenAt: signal.createdAt,
      });
    }

    const trend = trendMap.get(key);
    trend.totalSignals += 1;
    trend.lastSeenAt = trend.lastSeenAt > signal.createdAt ? trend.lastSeenAt : signal.createdAt;
    if (signal.signalType === 'wishlist') trend.wishlists += 1;
    else trend.searches += 1;
  });

  return [...trendMap.values()]
    .map((trend) => ({
      ...trend,
      demandScore: trend.searches + (trend.wishlists * 2),
    }))
    .sort((a, b) => (b.demandScore - a.demandScore) || (b.totalSignals - a.totalSignals))
    .slice(0, 6);
};

exports.getFarmerOverview = async (farmerId) => {
  const [stats, monthlySales, categoryDistribution, salesMix, demandTrends] = await Promise.all([
    exports.getFarmerStats(farmerId),
    exports.getMonthlyRevenue(farmerId),
    exports.getCategoryDistribution(farmerId),
    exports.getSalesMix(farmerId),
    exports.getDemandTrends(farmerId),
  ]);

  return {
    totals: {
      totalRevenue: stats.totalRevenue,
      totalProfit: stats.totalProfit,
      monthlyIncome: stats.monthlyIncome,
      totalOrders: stats.totalOrders,
      deliveredOrders: stats.deliveredOrders,
      productsListed: stats.productsListed,
      organicCount: stats.organicCount,
      totalUnitsSold: stats.totalUnitsSold,
    },
    bestSellingCrop: stats.bestSellingCrop,
    salesMix,
    monthlySales,
    categoryDistribution,
    demandTrends,
    insights: {
      profitMethod: stats.profitMethod,
      profitLabel: stats.profitLabel,
      profitDescription: stats.profitDescription,
      experienceStars: stats.experienceStars,
      demandWindowDays: DEMAND_WINDOW_DAYS,
    },
  };
};
