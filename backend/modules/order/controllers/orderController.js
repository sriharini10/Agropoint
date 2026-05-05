/**
 * AgroPoint – Order Controller
 */
const orderService = require('../services/orderService');

exports.getAll  = async (req, res, next) => { try { const d = await orderService.getAll(req.user.id, req.query); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.getById = async (req, res, next) => { try { const d = await orderService.getById(req.params.id);  res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.create  = async (req, res, next) => { try { const d = await orderService.create(req.user.id, req.body); res.status(201).json({ success: true, data: d }); } catch(e){ next(e); } };
exports.update  = async (req, res, next) => { try { const d = await orderService.update(req.params.id, req.user.id, req.body); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.remove  = async (req, res, next) => { try { await orderService.remove(req.params.id, req.user.id); res.json({ success: true, message: 'Deleted' }); } catch(e){ next(e); } };
exports.getRecentForFarmer = async (req, res, next) => { try { const d = await orderService.getRecentForFarmer(req.user.id); res.json({ success: true, data: d }); } catch(e){ next(e); } };
