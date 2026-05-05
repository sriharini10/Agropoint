/**
 * AgroPoint – Notification Routes
 */
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/notificationController');
const { protect } = require('../../../middleware/authMiddleware');

router.get('/',       protect, ctrl.getAll);
router.get('/demand-alerts', protect, ctrl.getDemandAlerts);
router.post('/demand-signal', protect, ctrl.recordDemandSignal);
router.get('/:id',    protect, ctrl.getById);
router.post('/',      protect, ctrl.create);
router.put('/:id',    protect, ctrl.update);
router.delete('/:id', protect, ctrl.remove);

module.exports = router;
