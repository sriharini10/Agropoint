const DEFAULT_LANGUAGE = 'en';
const SUPPORTED_LANGUAGES = new Set(['en', 'ta']);

const normalizeLanguage = (value) => {
  const lang = String(value || '').trim().toLowerCase().split(',')[0].split('-')[0];
  return SUPPORTED_LANGUAGES.has(lang) ? lang : DEFAULT_LANGUAGE;
};

const localizationMiddleware = (req, _res, next) => {
  req.locale = normalizeLanguage(req.headers['accept-language']);
  req.region = String(req.headers['x-region'] || 'IN').trim().toUpperCase() || 'IN';
  next();
};

module.exports = { localizationMiddleware, normalizeLanguage, DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES };
