/**
 * AgroPoint – Chat Controller
 */
const chatService = require('../services/chatService');

exports.getAll  = async (req, res, next) => { try { const d = await chatService.getAll(req.user.id, req.query); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.getById = async (req, res, next) => { try { const d = await chatService.getById(req.params.id, req.user.id);  res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.create  = async (req, res, next) => { try { const d = await chatService.create(req.user.id, req.body); res.status(201).json({ success: true, data: d }); } catch(e){ next(e); } };
exports.update  = async (req, res, next) => { try { const d = await chatService.update(req.params.id, req.user.id, req.body); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.remove  = async (req, res, next) => { try { await chatService.remove(req.params.id, req.user.id); res.json({ success: true, message: 'Deleted' }); } catch(e){ next(e); } };
