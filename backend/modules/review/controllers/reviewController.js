const reviewService = require('../services/smartReviewService');

exports.getAll = async (req, res, next) => { try { const d = await reviewService.getAll(req.user.id, req.query); res.json({ success: true, data: d }); } catch (e) { next(e); } };
exports.getById = async (req, res, next) => { try { const d = await reviewService.getById(req.params.id, req.user.id); res.json({ success: true, data: d }); } catch (e) { next(e); } };
exports.create = async (req, res, next) => { try { const d = await reviewService.create(req.user.id, req.body); res.status(201).json({ success: true, data: d }); } catch (e) { next(e); } };
exports.update = async (req, res, next) => { try { const d = await reviewService.update(req.params.id, req.user.id, req.body); res.json({ success: true, data: d }); } catch (e) { next(e); } };
exports.remove = async (req, res, next) => { try { await reviewService.remove(req.params.id, req.user.id); res.json({ success: true, message: 'Deleted' }); } catch (e) { next(e); } };
