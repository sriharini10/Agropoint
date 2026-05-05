/**
 * AgroPoint – Equipment Controller
 */
const equipmentService = require('../services/equipmentService');

exports.getAll  = async (req, res, next) => { try { const d = await equipmentService.getAll(req.user.id, req.query); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.getById = async (req, res, next) => { try { const d = await equipmentService.getById(req.params.id);  res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.create  = async (req, res, next) => { try { const d = await equipmentService.create(req.user.id, req.body); res.status(201).json({ success: true, data: d }); } catch(e){ next(e); } };
exports.update  = async (req, res, next) => { try { const d = await equipmentService.update(req.params.id, req.user.id, req.body); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.remove  = async (req, res, next) => { try { await equipmentService.remove(req.params.id, req.user.id); res.json({ success: true, message: 'Deleted' }); } catch(e){ next(e); } };
exports.getRentalRequests = async (req, res, next) => { try { const d = await equipmentService.getRentalRequests(req.user.id, req.query); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.createRentalRequest = async (req, res, next) => { try { const d = await equipmentService.createRentalRequest(req.params.id, req.user.id, req.body); res.status(201).json({ success: true, data: d }); } catch(e){ next(e); } };
exports.updateRentalRequest = async (req, res, next) => { try { const d = await equipmentService.updateRentalRequest(req.params.requestId, req.user.id, req.body); res.json({ success: true, data: d }); } catch(e){ next(e); } };
