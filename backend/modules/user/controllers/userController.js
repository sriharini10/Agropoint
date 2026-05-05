/**
 * AgroPoint – User Controller
 */
const userService = require('../services/userService');

exports.getAll  = async (req, res, next) => { try { const d = await userService.getAll(req.user.id, req.query); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.getById = async (req, res, next) => { try { const d = await userService.getById(req.params.id);  res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.create  = async (req, res, next) => { try { const d = await userService.create(req.user.id, req.body); res.status(201).json({ success: true, data: d }); } catch(e){ next(e); } };
exports.update  = async (req, res, next) => { try { const d = await userService.update(req.params.id, req.user.id, req.body); res.json({ success: true, data: d }); } catch(e){ next(e); } };
exports.remove  = async (req, res, next) => { try { await userService.remove(req.params.id, req.user.id); res.json({ success: true, message: 'Deleted' }); } catch(e){ next(e); } };
exports.updateMyPreferences = async (req, res, next) => { try { const d = await userService.updateMyPreferences(req.user.id, req.body); res.json({ success: true, data: d }); } catch(e){ next(e); } };
