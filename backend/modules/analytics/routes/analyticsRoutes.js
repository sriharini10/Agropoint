/**
 * AgroPoint - Analytics Routes
 */
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/analyticsController');
const { protect } = require('../../../middleware/authMiddleware');
const { farmerOnly } = require('../../../middleware/roleMiddleware');

router.get('/farmer/overview', protect, farmerOnly, ctrl.getFarmerOverview);
router.get('/farmer/stats', protect, farmerOnly, ctrl.getFarmerDashboardStats);
router.get('/farmer/monthly', protect, farmerOnly, ctrl.getMonthlyRevenue);
router.get('/farmer/categories', protect, farmerOnly, ctrl.getCategoryDistribution);
router.get('/farmer/sales-mix', protect, farmerOnly, ctrl.getSalesMix);
router.get('/farmer/demand-trends', protect, farmerOnly, ctrl.getDemandTrends);

module.exports = router;
