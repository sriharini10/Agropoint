/**
 * AgroPoint – Resource Routes
 */
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/resourceController');
const { protect } = require('../../../middleware/authMiddleware');
const { farmerOnly } = require('../../../middleware/roleMiddleware');

router.get('/',       protect, ctrl.getAll);
router.get('/:id',    protect, ctrl.getById);
router.post('/',      protect, farmerOnly, ctrl.create);
router.put('/:id',    protect, farmerOnly, ctrl.update);
router.delete('/:id', protect, farmerOnly, ctrl.remove);

module.exports = router;
