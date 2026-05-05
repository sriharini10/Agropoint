/**
 * AgroPoint – Community Controller
 */
const communityService = require('../services/communityService');

exports.getAll  = async (req, res, next) => { try { const d = await communityService.getAll(req.user.id, req.query); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.getById = async (req, res, next) => { try { const d = await communityService.getById(req.params.id);  res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.create  = async (req, res, next) => { try { const d = await communityService.create(req.user.id, req.body); res.status(201).json({ success: true, data: d }); } catch(e){ next(e); } };
exports.update  = async (req, res, next) => { try { const d = await communityService.update(req.params.id, req.user.id, req.body); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.remove  = async (req, res, next) => { try { await communityService.remove(req.params.id, req.user.id); res.json({ success: true, message: 'Deleted' }); } catch(e){ next(e); } };
