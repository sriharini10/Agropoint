/**
 * AgroPoint – Consumer Routes
 */
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/consumerController');
const { protect } = require('../../../middleware/authMiddleware');

router.get('/',       protect, ctrl.getAll);
router.get('/me/profile', protect, ctrl.getMyProfile);
router.patch('/me/profile', protect, ctrl.updateMyProfile);
router.post('/me/saved-farmers/:farmerId', protect, ctrl.addSavedFarmer);
router.delete('/me/saved-farmers/:farmerId', protect, ctrl.removeSavedFarmer);
router.get('/:id',    protect, ctrl.getById);
router.post('/',      protect, ctrl.create);
router.put('/:id',    protect, ctrl.update);
router.delete('/:id', protect, ctrl.remove);

module.exports = router;
