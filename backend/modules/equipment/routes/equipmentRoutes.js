/**
 * AgroPoint – Equipment Routes
 */
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/equipmentController');
const { protect } = require('../../../middleware/authMiddleware');
const { farmerOnly } = require('../../../middleware/roleMiddleware');

router.get('/',                         protect, ctrl.getAll);
router.get('/rental-requests',         protect, farmerOnly, ctrl.getRentalRequests);
router.get('/:id',                      protect, ctrl.getById);
router.post('/',                        protect, farmerOnly, ctrl.create);
router.post('/:id/request',             protect, farmerOnly, ctrl.createRentalRequest);
router.put('/:id',                      protect, farmerOnly, ctrl.update);
router.patch('/rental-requests/:requestId', protect, farmerOnly, ctrl.updateRentalRequest);
router.delete('/:id',                   protect, farmerOnly, ctrl.remove);

module.exports = router;
