/**
 * AgroPoint - Analytics Controller
 */
const analyticsService = require('../services/analyticsService');

exports.getFarmerOverview = async (req, res, next) => {
  try {
    const data = await analyticsService.getFarmerOverview(req.user.id);
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
};

exports.getFarmerDashboardStats = async (req, res, next) => {
  try {
    const data = await analyticsService.getFarmerStats(req.user.id);
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
};

exports.getMonthlyRevenue = async (req, res, next) => {
  try {
    const data = await analyticsService.getMonthlyRevenue(req.user.id);
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
};

exports.getCategoryDistribution = async (req, res, next) => {
  try {
    const data = await analyticsService.getCategoryDistribution(req.user.id);
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
};

exports.getSalesMix = async (req, res, next) => {
  try {
    const data = await analyticsService.getSalesMix(req.user.id);
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
};

exports.getDemandTrends = async (req, res, next) => {
  try {
    const data = await analyticsService.getDemandTrends(req.user.id);
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
};
