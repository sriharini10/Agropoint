/**
 * AgroPoint – Consumer Controller
 */
const consumerService = require('../services/consumerService');

exports.getAll  = async (req, res, next) => { try { const d = await consumerService.getAll(req.user.id, req.query); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.getById = async (req, res, next) => { try { const d = await consumerService.getById(req.params.id);  res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.create  = async (req, res, next) => { try { const d = await consumerService.create(req.user.id, req.body); res.status(201).json({ success: true, data: d }); } catch(e){ next(e); } };
exports.update  = async (req, res, next) => { try { const d = await consumerService.update(req.params.id, req.user.id, req.body); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.remove  = async (req, res, next) => { try { await consumerService.remove(req.params.id, req.user.id); res.json({ success: true, message: 'Deleted' }); } catch(e){ next(e); } };
exports.getMyProfile = async (req, res, next) => { try { const d = await consumerService.getMyProfile(req.user.id); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.updateMyProfile = async (req, res, next) => { try { const d = await consumerService.updateMyProfile(req.user.id, req.body); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.addSavedFarmer = async (req, res, next) => { try { const d = await consumerService.addSavedFarmer(req.user.id, req.params.farmerId); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.removeSavedFarmer = async (req, res, next) => { try { const d = await consumerService.removeSavedFarmer(req.user.id, req.params.farmerId); res.json({ success: true, data: d }); } catch(e){ next(e); } };
