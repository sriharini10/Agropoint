/**
 * AgroPoint – Product Controller
 */
const productService = require('../services/productService');

exports.createProduct  = async (req, res, next) => { try { const p = await productService.createProduct(req.user.id, req.body); res.status(201).json({ success: true, data: p }); } catch (e) { next(e); } };
exports.getMyProducts  = async (req, res, next) => { try { const p = await productService.getMyProducts(req.user.id); res.status(200).json({ success: true, data: p }); } catch (e) { next(e); } };
exports.getProductFeed = async (req, res, next) => { try { const p = await productService.getProductFeed(req.user, req.query); res.status(200).json({ success: true, data: p }); } catch (e) { next(e); } };
exports.getProductById = async (req, res, next) => { try { const p = await productService.getProductById(req.params.id); res.status(200).json({ success: true, data: p }); } catch (e) { next(e); } };
exports.updateProduct  = async (req, res, next) => { try { const p = await productService.updateProduct(req.params.id, req.user.id, req.body); res.status(200).json({ success: true, data: p }); } catch (e) { next(e); } };
exports.deleteProduct  = async (req, res, next) => { try { await productService.deleteProduct(req.params.id, req.user.id); res.status(200).json({ success: true, message: 'Product deleted' }); } catch (e) { next(e); } };
exports.searchProducts = async (req, res, next) => { try { const p = await productService.searchProducts(req.query); res.status(200).json({ success: true, data: p }); } catch (e) { next(e); } };
