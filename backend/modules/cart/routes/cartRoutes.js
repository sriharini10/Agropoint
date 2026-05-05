/**
 * AgroPoint – Cart Routes
 */
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/cartController');
const { protect } = require('../../../middleware/authMiddleware');

router.get('/',       protect, ctrl.getAll);
router.post('/add',   protect, ctrl.create);
router.patch('/update/:id', protect, ctrl.update);
router.delete('/remove/:id', protect, ctrl.remove);
router.get('/:id',    protect, ctrl.getById);
router.post('/',      protect, ctrl.create);
router.put('/:id',    protect, ctrl.update);
router.delete('/:id', protect, ctrl.remove);

module.exports = router;
