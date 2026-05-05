/**
 * AgroPoint – Farmer Controller
 */
const farmerService = require('../services/farmerService');

exports.getAll  = async (req, res, next) => { try { const d = await farmerService.getAll(req.user.id, req.query); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.getById = async (req, res, next) => { try { const d = await farmerService.getById(req.params.id);  res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.create  = async (req, res, next) => { try { const d = await farmerService.create(req.user.id, req.body); res.status(201).json({ success: true, data: d }); } catch(e){ next(e); } };
exports.update  = async (req, res, next) => { try { const d = await farmerService.update(req.params.id, req.user.id, req.body); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.remove  = async (req, res, next) => { try { await farmerService.remove(req.params.id, req.user.id); res.json({ success: true, message: 'Deleted' }); } catch(e){ next(e); } };
exports.getNearby = async (req, res, next) => { try { const d = await farmerService.getNearby(req.user.id); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.getDashboardStats = async (req, res, next) => { try { const d = await farmerService.getDashboardStats(req.user.id); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.getMyProfile = async (req, res, next) => { try { const d = await farmerService.getMyProfile(req.user.id); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.updateMyProfile = async (req, res, next) => { try { const d = await farmerService.updateMyProfile(req.user.id, req.body); res.json({ success: true, data: d }); } catch(e){ next(e); } };
