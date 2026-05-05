/**
 * AgroPoint – Farmer Routes
 */
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/farmerController');
const { protect } = require('../../../middleware/authMiddleware');

router.get('/',       protect, ctrl.getAll);
router.get('/nearby', protect, ctrl.getNearby);
router.get('/me/profile', protect, ctrl.getMyProfile);
router.get('/dashboard/stats', protect, ctrl.getDashboardStats);
router.patch('/me/profile', protect, ctrl.updateMyProfile);
router.get('/:id',    protect, ctrl.getById);
router.post('/',      protect, ctrl.create);
router.put('/:id',    protect, ctrl.update);
router.delete('/:id', protect, ctrl.remove);

module.exports = router;
