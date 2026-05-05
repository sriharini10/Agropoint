const { normalizeLanguage } = require('../middleware/localizationMiddleware');

const translate = (lang, messages) => {
  const normalized = normalizeLanguage(lang);
  return messages[normalized] || messages.en || '';
};

const notificationText = {
  demandAlertTitle: ({ cropName, isOrganic }, lang) => translate(lang, {
    en: `High Demand: ${isOrganic ? 'Organic ' : ''}${cropName}`,
    ta: `அதிக தேவை: ${isOrganic ? 'இயற்கை ' : ''}${cropName}`,
  }),
  demandAlertMessage: ({ cropName, isOrganic, city, searches, wishlists, uniqueConsumers }, lang) => translate(lang, {
    en: `High demand for ${isOrganic ? 'Organic ' : ''}${cropName}${city ? ` near ${city}` : ' in your area'}. ${searches} search${searches === 1 ? '' : 'es'}, ${wishlists} wishlist save${wishlists === 1 ? '' : 's'}, and ${uniqueConsumers} interested consumer${uniqueConsumers === 1 ? '' : 's'} detected recently. Consider updating stock or price.`,
    ta: `${city ? `${city} அருகே` : 'உங்கள் பகுதியில்'} ${isOrganic ? 'இயற்கை ' : ''}${cropName}க்கு அதிக தேவை உள்ளது. சமீபத்தில் ${searches} தேடல்கள், ${wishlists} விருப்பப்பட்டியல் சேமிப்புகள், மற்றும் ${uniqueConsumers} ஆர்வமுள்ள நுகர்வோர் பதிவாகியுள்ளனர். பங்கு அல்லது விலையை புதுப்பிப்பதை பரிசீலிக்கவும்.`,
  }),
};

module.exports = { translate, notificationText };
