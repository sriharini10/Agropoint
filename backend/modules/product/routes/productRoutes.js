/**
 * AgroPoint – Product Routes
 */
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/productController');
const { protect }      = require('../../../middleware/authMiddleware');
const { farmerOnly }   = require('../../../middleware/roleMiddleware');

router.get('/feed',     protect, ctrl.getProductFeed);
router.get('/search',   protect, ctrl.searchProducts);
router.get('/my',       protect, farmerOnly, ctrl.getMyProducts);
router.post('/',        protect, farmerOnly, ctrl.createProduct);
router.get('/:id',      protect, ctrl.getProductById);
router.put('/:id',      protect, farmerOnly, ctrl.updateProduct);
router.delete('/:id',   protect, farmerOnly, ctrl.deleteProduct);

module.exports = router;
