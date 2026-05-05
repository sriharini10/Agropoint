/**
 * AgroPoint – Notification Controller
 */
const notificationService = require('../services/notificationService');

exports.getAll  = async (req, res, next) => { try { const d = await notificationService.getAll(req.user.id, req.query); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.getById = async (req, res, next) => { try { const d = await notificationService.getById(req.params.id);  res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.create  = async (req, res, next) => { try { const d = await notificationService.create(req.user.id, req.body); res.status(201).json({ success: true, data: d }); } catch(e){ next(e); } };
exports.update  = async (req, res, next) => { try { const d = await notificationService.update(req.params.id, req.user.id, req.body); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.remove  = async (req, res, next) => { try { await notificationService.remove(req.params.id, req.user.id); res.json({ success: true, message: 'Deleted' }); } catch(e){ next(e); } };
exports.getDemandAlerts = async (req, res, next) => { try { const d = await notificationService.getDemandAlerts(req.user.id); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.recordDemandSignal = async (req, res, next) => { try { const d = await notificationService.recordDemandSignal(req.user.id, req.body); res.status(201).json({ success: true, data: d }); } catch(e){ next(e); } };
