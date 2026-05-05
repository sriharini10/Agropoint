/**
 * AgroPoint - Analytics Module JS
 */
const localizeAnalytics = (en, ta) => getCurrentLanguage() === 'ta' ? ta : en;
const localizeAnalyticsMonth = (label) => {
  const normalized = String(label || '').trim().toLowerCase();
  const labels = {
    may: localizeAnalytics('May', 'மே'),
    jun: localizeAnalytics('Jun', 'ஜூன்'),
    july: localizeAnalytics('Jul', 'ஜூலை'),
    jul: localizeAnalytics('Jul', 'ஜூலை'),
    aug: localizeAnalytics('Aug', 'ஆக'),
    sept: localizeAnalytics('Sept', 'செப்'),
    sep: localizeAnalytics('Sep', 'செப்'),
    oct: localizeAnalytics('Oct', 'அக்'),
    nov: localizeAnalytics('Nov', 'நவ'),
    dec: localizeAnalytics('Dec', 'டிச'),
    jan: localizeAnalytics('Jan', 'ஜன'),
    feb: localizeAnalytics('Feb', 'பிப்'),
    mar: localizeAnalytics('Mar', 'மார்'),
    apr: localizeAnalytics('Apr', 'ஏப்'),
  };
  return labels[normalized] || label || '';
};
const localizeAnalyticsCategory = (label) => {
  const normalized = String(label || '').trim().toLowerCase();
  const labels = {
    others: localizeAnalytics('others', 'மற்றவை'),
    vegetables: localizeAnalytics('vegetables', 'காய்கறிகள்'),
    fruits: localizeAnalytics('fruits', 'பழங்கள்'),
    grains: localizeAnalytics('grains', 'தானியங்கள்'),
    paddy: localizeAnalytics('paddy', 'நெல்'),
  };
  return labels[normalized] || label || '';
};
const tamilCropNameMap = {
  tomato: '\u0BA4\u0B95\u0BCD\u0B95\u0BBE\u0BB3\u0BBF',
  paddy: '\u0BA8\u0BC6\u0BB2\u0BCD',
  rice: '\u0B85\u0BB0\u0BBF\u0B9A\u0BBF',
  millets: '\u0B95\u0BC7\u0BB4\u0BCD\u0BB5\u0BB0\u0B95\u0BC1',
  millet: '\u0B95\u0BC7\u0BB4\u0BCD\u0BB5\u0BB0\u0B95\u0BC1',
  onion: '\u0BB5\u0BC6\u0B99\u0BCD\u0B95\u0BBE\u0BAF\u0BAE\u0BCD',
  potato: '\u0B89\u0BB0\u0BC1\u0BB3\u0BC8\u0B95\u0BCD\u0B95\u0BBF\u0BB4\u0B99\u0BCD\u0B95\u0BC1',
  brinjal: '\u0B95\u0BA4\u0BCD\u0BA4\u0BBF\u0BB0\u0BBF\u0B95\u0BCD\u0B95\u0BBE\u0BAF\u0BCD',
  mango: '\u0BAE\u0BBE\u0BAE\u0BCD\u0BAA\u0BB4\u0BAE\u0BCD',
  banana: '\u0BB5\u0BBE\u0BB4\u0BC8\u0BAA\u0BCD\u0BAA\u0BB4\u0BAE\u0BCD',
  wheat: '\u0B95\u0BCB\u0BA4\u0BC1\u0BAE\u0BC8',
  grapes: '\u0BA4\u0BBF\u0BB0\u0BBE\u0B9F\u0BCD\u0B9A\u0BC8',
  turmeric: '\u0BAE\u0B9E\u0BCD\u0B9A\u0BB3\u0BCD',
  chilli: '\u0BAE\u0BBF\u0BB3\u0B95\u0BBE\u0BAF\u0BCD',
  orange: '\u0B86\u0BB0\u0B9E\u0BCD\u0B9A\u0BC1',
  greens: '\u0B95\u0BC0\u0BB0\u0BC8',
};
const getLocalizedAnalyticsProductName = (item = {}) => {
  const englishName = item.cropName || item.name || '';
  if (getCurrentLanguage() !== 'ta') return englishName;
  if (item.cropNameTa) return item.cropNameTa;
  if (item.nameTa) return item.nameTa;
  const normalized = String(englishName).trim().toLowerCase();
  return tamilCropNameMap[normalized] || englishName;
};
const getLocalizedProfitLabel = (label = '') => {
  const normalized = String(label || '').trim().toLowerCase();
  const labels = {
    'total profit': localizeAnalytics('Total Profit', '\u0bae\u0bca\u0ba4\u0bcd\u0ba4 \u0bb2\u0bbe\u0baa\u0bae\u0bcd'),
    'estimated profit': localizeAnalytics('Estimated Profit', '\u0bae\u0ba4\u0bbf\u0baa\u0bcd\u0baa\u0bbf\u0b9f\u0bcd\u0b9f \u0bb2\u0bbe\u0baa\u0bae\u0bcd'),
    profit: localizeAnalytics('Profit', '\u0bb2\u0bbe\u0baa\u0bae\u0bcd'),
  };
  return labels[normalized] || label || localizeAnalytics('Profit', '\u0bb2\u0bbe\u0baa\u0bae\u0bcd');
};

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function updateAnalyticsHero() {
  const eyebrow = document.getElementById('analyticsHeroEyebrow');
  const title = document.getElementById('analyticsHeroTitle');
  const subtitle = document.getElementById('analyticsHeroSubtitle');
  if (eyebrow) eyebrow.textContent = localizeAnalytics('Profit & Revenue Analytics', 'லாபம் மற்றும் வருமான பகுப்பாய்வு');
  if (title) title.textContent = localizeAnalytics('Understand earnings, demand, and what to grow next.', 'வருமானம், தேவை, அடுத்ததாக என்ன வளர்க்க வேண்டும் என்பதை புரிந்துகொள்ளுங்கள்.');
  if (subtitle) subtitle.textContent = localizeAnalytics('Track revenue, profit, monthly income, best-selling crops, organic sales mix, and customer demand trends in one place.', 'வருமானம், லாபம், மாத வருமானம், அதிகம் விற்ற பயிர்கள், இயற்கை விற்பனை கலவை மற்றும் வாடிக்கையாளர் தேவை போக்குகளை ஒரே இடத்தில் பார்க்கவும்.');
}

function updateAnalyticsPanels() {
  const mappings = [
    ['analyticsBarLabel', localizeAnalytics('Bar Chart', 'பட்டியல் வரைபடம்')],
    ['analyticsMonthlySalesTitle', localizeAnalytics('Monthly Sales', 'மாதாந்திர விற்பனை')],
    ['analyticsRevenueTrendText', localizeAnalytics('Revenue bars with profit trend', 'வருமான பட்டைகள் மற்றும் லாபப் போக்கு')],
    ['analyticsPieLabel', localizeAnalytics('Pie Chart', 'வட்ட வரைபடம்')],
    ['analyticsCategoryTitle', localizeAnalytics('Crop Category Distribution', 'பயிர் வகை விநியோகம்')],
    ['analyticsCategoryText', localizeAnalytics('Based on sold crops and revenue share', 'விற்கப்பட்ட பயிர்கள் மற்றும் வருமானப் பங்கின் அடிப்படையில்')],
    ['analyticsSalesMixLabel', localizeAnalytics('Sales Mix', 'விற்பனை கலவை')],
    ['analyticsSalesMixTitle', localizeAnalytics('Organic vs Non-Organic Sales', 'இயற்கை மற்றும் இயற்கையல்லாத விற்பனை')],
    ['analyticsCustomerInsightLabel', localizeAnalytics('Customer Insight', 'வாடிக்கையாளர் பார்வை')],
    ['analyticsDemandTitle', localizeAnalytics('Demand Trends', 'தேவை போக்குகள்')],
    ['analyticsDemandText', localizeAnalytics('Recent customer searches and wishlists', 'சமீபத்திய வாடிக்கையாளர் தேடல்கள் மற்றும் விருப்பப்பட்டியல்கள்')],
  ];
  mappings.forEach(([id, text]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  });
}

function renderStats(stats = {}) {
  const target = document.getElementById('analyticsStats');
  const bestSelling = stats.bestSellingCrop;
  const profitLabel = getLocalizedProfitLabel(stats.profitLabel || localizeAnalytics('Profit', 'லாபம்'));

  const cards = [
    {
      icon: 'Rs',
      label: localizeAnalytics('Total Revenue', 'மொத்த வருமானம்'),
      value: format.currency(stats.totalRevenue || 0),
      note: `${stats.deliveredOrders || 0} ${localizeAnalytics('delivered orders', 'வழங்கப்பட்ட ஆர்டர்கள்')}`,
    },
    {
      icon: 'Pi',
      label: profitLabel,
      value: format.currency(stats.totalProfit || 0),
      note: stats.profitMethod === 'actual'
        ? localizeAnalytics('Calculated from recorded crop costs.', 'பதிவுசெய்யப்பட்ட பயிர் செலவுகளிலிருந்து கணக்கிடப்பட்டது.')
        : localizeAnalytics('Estimated from category cost ratios.', 'வகை செலவு விகிதங்களின் அடிப்படையில் மதிப்பிடப்பட்டது.'),
    },
    {
      icon: 'Mi',
      label: localizeAnalytics('Monthly Income', 'மாத வருமானம்'),
      value: format.currency(stats.monthlyIncome || 0),
      note: localizeAnalytics('Current month delivered income', 'இந்த மாத வழங்கப்பட்ட வருமானம்'),
    },
    {
      icon: 'Bs',
      label: localizeAnalytics('Best Selling Crop', 'அதிகம் விற்ற பயிர்'),
      value: bestSelling ? escapeHtml(getLocalizedAnalyticsProductName(bestSelling)) : localizeAnalytics('No sales yet', 'இன்னும் விற்பனை இல்லை'),
      note: bestSelling
        ? `${Number(bestSelling.quantity || 0).toLocaleString('en-IN')} ${localizeAnalytics('units sold', 'அலகுகள் விற்றன')}`
        : localizeAnalytics('Start selling to unlock this insight', 'இந்த தகவலை காண விற்பனையைத் தொடங்குங்கள்'),
    },
    {
      icon: 'Od',
      label: localizeAnalytics('Customer Orders', 'வாடிக்கையாளர் ஆர்டர்கள்'),
      value: Number(stats.totalOrders || 0).toLocaleString('en-IN'),
      note: `${Number(stats.totalUnitsSold || 0).toLocaleString('en-IN')} ${localizeAnalytics('total units sold', 'மொத்த அலகுகள் விற்றன')}`,
    },
  ];

  target.innerHTML = cards.map((card) => `
    <article class="card analytics-stat-card">
      <div class="card-body">
        <div class="analytics-stat-card__label">
          <span>${card.label}</span>
          <span class="analytics-stat-card__icon">${card.icon}</span>
        </div>
        <div>
          <h3>${card.value}</h3>
          <p>${card.note}</p>
        </div>
      </div>
    </article>
  `).join('');
}

function renderProfitNote(stats = {}) {
  const target = document.getElementById('profitNote');
  const bestSelling = stats.bestSellingCrop;
  target.innerHTML = `
    <strong>${escapeHtml(getLocalizedProfitLabel(stats.profitLabel || localizeAnalytics('Profit', 'லாபம்')))} ${localizeAnalytics('insight', 'பார்வை')}</strong>
    <span>${escapeHtml(stats.profitDescription || localizeAnalytics('Your analytics are ready.', 'உங்கள் பகுப்பாய்வு தயாராக உள்ளது.'))}</span>
    <span>${bestSelling
      ? `${localizeAnalytics('Top crop right now:', 'இப்போது சிறந்த பயிர்:')} ${escapeHtml(getLocalizedAnalyticsProductName(bestSelling))} ${localizeAnalytics('generating', 'உருவாக்குவது')} ${format.currency(bestSelling.revenue || 0)}.`
      : localizeAnalytics('Sell more crops to unlock top-performer insight.', 'சிறந்த செயல்திறன் பார்வையை திறக்க மேலும் பயிர்களை விற்கவும்.')}</span>
  `;
}

function renderMonthlyChart(monthlySales = [], profitLabel = localizeAnalytics('Profit', 'லாபம்')) {
  const target = document.getElementById('revenueChart');
  const maxRevenue = Math.max(...monthlySales.map((item) => item.revenue || 0), 1);

  target.innerHTML = monthlySales.length ? `
    <div class="analytics-bar-chart">
      ${monthlySales.map((item) => `
        <div class="analytics-bar-chart__item">
          <div class="analytics-bar-chart__meta">
            <span class="analytics-bar-chart__revenue">${format.currency(item.revenue || 0)}</span>
            <span class="analytics-bar-chart__profit">${escapeHtml(localizeAnalytics('Total Profit', 'மொத்த லாபம்'))}: ${format.currency(item.profit || 0)}</span>
          </div>
          <div class="analytics-bar-chart__track">
            <div class="analytics-bar-chart__bar" style="height:${Math.max(((item.revenue || 0) / maxRevenue) * 100, 6)}%;"></div>
          </div>
          <span class="analytics-bar-chart__label">${escapeHtml(localizeAnalyticsMonth(item.label || ''))}</span>
        </div>
      `).join('')}
    </div>
  ` : `<p class="analytics-empty">${localizeAnalytics('No monthly sales data available yet.', 'இன்னும் மாதாந்திர விற்பனை தரவு இல்லை.')}</p>`;
}

function renderCategoryChart(categories = []) {
  const target = document.getElementById('categoryChart');
  const fallback = [{ category: localizeAnalytics('No sales yet', 'இன்னும் விற்பனை இல்லை'), quantity: 1, revenue: 0 }];
  const source = categories.length ? categories : fallback;
  const palette = ['#2e7d32', '#ffb300', '#00897b', '#ef6c00', '#1565c0', '#6d4c41', '#8e24aa'];
  const values = source.map((item) => item.revenue > 0 ? item.revenue : item.quantity || item.count || 0);
  const total = values.reduce((sum, value) => sum + value, 0) || 1;

  let currentAngle = 0;
  const gradient = source.map((item, index) => {
    const slice = ((values[index] || 0) / total) * 360;
    const start = currentAngle;
    currentAngle += slice;
    return `${palette[index % palette.length]} ${start}deg ${currentAngle}deg`;
  }).join(', ');

  target.innerHTML = `
    <div class="analytics-pie-chart">
      <div class="analytics-pie-chart__visual" style="background: conic-gradient(${gradient});"></div>
      <div class="analytics-pie-chart__legend">
        ${source.map((item, index) => `
          <div class="analytics-pie-chart__legend-item">
            <span class="analytics-pie-chart__swatch" style="background:${palette[index % palette.length]};"></span>
            <div>
              <div class="analytics-pie-chart__name">${escapeHtml(localizeAnalyticsCategory(item.category))}</div>
              <div class="analytics-pie-chart__value">${Number(values[index] || 0).toLocaleString('en-IN')} ${localizeAnalytics('value units', 'மதிப்பு அலகுகள்')}</div>
            </div>
            <strong>${Math.round(((values[index] || 0) / total) * 100)}%</strong>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderSalesMix(mix = {}) {
  const target = document.getElementById('salesMix');
  const organic = mix.organic || {};
  const nonOrganic = mix.nonOrganic || {};

  const blocks = [
    { title: localizeAnalytics('Organic Sales', 'இயற்கை விற்பனை'), modifier: 'organic', badge: localizeAnalytics('High value crops', 'அதிக மதிப்புள்ள பயிர்கள்'), data: organic },
    { title: localizeAnalytics('Non-Organic Sales', 'இயற்கையல்லாத விற்பனை'), modifier: 'standard', badge: localizeAnalytics('Regular market sales', 'சாதாரண சந்தை விற்பனை'), data: nonOrganic },
  ];

  target.innerHTML = `
    <div class="analytics-mix">
      ${blocks.map((block) => `
        <article class="analytics-mix-card analytics-mix-card--${block.modifier}">
          <div class="analytics-mix-card__header">
            <h4>${block.title}</h4>
            <span class="analytics-pill analytics-pill--${block.modifier === 'organic' ? 'green' : 'amber'}">${block.badge}</span>
          </div>
          <div class="analytics-mix-card__values">
            <div>
              <strong>${format.currency(block.data.revenue || 0)}</strong>
              <span>${localizeAnalytics('Revenue', 'வருமானம்')}</span>
            </div>
            <div>
              <strong>${Number(block.data.quantity || 0).toLocaleString('en-IN')}</strong>
              <span>${localizeAnalytics('Units sold', 'விற்ற அலகுகள்')}</span>
            </div>
            <div>
              <strong>${Number(block.data.orders || 0).toLocaleString('en-IN')}</strong>
              <span>${localizeAnalytics('Orders', 'ஆர்டர்கள்')}</span>
            </div>
          </div>
        </article>
      `).join('')}
    </div>
  `;
}

function renderDemandTrends(trends = []) {
  const target = document.getElementById('demandTrends');

  if (!trends.length) {
    target.innerHTML = `<p class="analytics-empty">${localizeAnalytics('No strong customer demand trends have been recorded yet. Search and wishlist activity from consumers will start appearing here automatically.', 'வலுவான வாடிக்கையாளர் தேவை போக்குகள் இன்னும் பதிவு செய்யப்படவில்லை. தேடல் மற்றும் விருப்பப்பட்டியல் செயல்பாடுகள் பின்னர் இங்கு தோன்றும்.')}</p>`;
    return;
  }

  target.innerHTML = `
    <div class="analytics-demand-list">
      ${trends.map((trend) => `
        <article class="analytics-demand-item">
          <div class="analytics-demand-item__top">
            <div>
              <strong>${escapeHtml(getLocalizedAnalyticsProductName(trend))}</strong>
              <div class="analytics-demand-item__meta">
                <span>${Number(trend.searches || 0).toLocaleString('en-IN')} ${localizeAnalytics('searches', 'தேடல்கள்')}</span>
                <span>${Number(trend.wishlists || 0).toLocaleString('en-IN')} ${localizeAnalytics('wishlists', 'விருப்பப்பட்டியல்கள்')}</span>
                <span>${Number(trend.totalSignals || 0).toLocaleString('en-IN')} ${localizeAnalytics('total signals', 'மொத்த சிக்னல்கள்')}</span>
              </div>
            </div>
            <span class="analytics-pill analytics-pill--${trend.isOrganic ? 'green' : 'amber'}">${localizeAnalytics('Demand score', 'தேவை மதிப்பெண்')} ${Number(trend.demandScore || 0).toLocaleString('en-IN')}</span>
          </div>
        </article>
      `).join('')}
    </div>
  `;
}

function renderSectionError(elementId, message) {
  const target = document.getElementById(elementId);
  if (!target) return;
  target.innerHTML = `<p class="analytics-empty">${escapeHtml(message)}</p>`;
}

async function loadAnalytics() {
  const [statsRes, monthlyRes, categoriesRes, salesMixRes, demandRes] = await Promise.allSettled([
    api.get('/analytics/farmer/stats'),
    api.get('/analytics/farmer/monthly'),
    api.get('/analytics/farmer/categories'),
    api.get('/analytics/farmer/sales-mix'),
    api.get('/analytics/farmer/demand-trends'),
  ]);

  const stats = statsRes.status === 'fulfilled' ? statsRes.value : {};
  renderStats(stats);
  renderProfitNote(stats);

  if (monthlyRes.status === 'fulfilled') renderMonthlyChart(monthlyRes.value, stats.profitLabel || localizeAnalytics('Profit', 'லாபம்'));
  else renderSectionError('revenueChart', monthlyRes.reason?.message || localizeAnalytics('Monthly sales chart is unavailable.', 'மாதாந்திர விற்பனை வரைபடம் கிடைக்கவில்லை.'));

  if (categoriesRes.status === 'fulfilled') renderCategoryChart(categoriesRes.value);
  else renderSectionError('categoryChart', categoriesRes.reason?.message || localizeAnalytics('Category distribution chart is unavailable.', 'வகை விநியோக வரைபடம் கிடைக்கவில்லை.'));

  if (salesMixRes.status === 'fulfilled') renderSalesMix(salesMixRes.value);
  else renderSectionError('salesMix', salesMixRes.reason?.message || localizeAnalytics('Sales mix is unavailable.', 'விற்பனை கலவை கிடைக்கவில்லை.'));

  if (demandRes.status === 'fulfilled') renderDemandTrends(demandRes.value);
  else renderSectionError('demandTrends', demandRes.reason?.message || localizeAnalytics('Demand trends are unavailable.', 'தேவை போக்குகள் கிடைக்கவில்லை.'));
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth('farmer')) return;
  updateAnalyticsHero();
  updateAnalyticsPanels();

  try {
    await loadAnalytics();
  } catch (error) {
    document.getElementById('analyticsStats').innerHTML = `<p class="analytics-empty">${localizeAnalytics('Unable to load analytics right now.', 'பகுப்பாய்வை இப்போது ஏற்ற முடியவில்லை.')}</p>`;
    renderSectionError('revenueChart', localizeAnalytics('Monthly sales chart is unavailable.', 'மாதாந்திர விற்பனை வரைபடம் கிடைக்கவில்லை.'));
    renderSectionError('categoryChart', localizeAnalytics('Category distribution chart is unavailable.', 'வகை விநியோக வரைபடம் கிடைக்கவில்லை.'));
    renderSectionError('salesMix', localizeAnalytics('Sales mix is unavailable.', 'விற்பனை கலவை கிடைக்கவில்லை.'));
    renderSectionError('demandTrends', localizeAnalytics('Demand trends are unavailable.', 'தேவை போக்குகள் கிடைக்கவில்லை.'));
    document.getElementById('profitNote').innerHTML = `<strong>${localizeAnalytics('Analytics unavailable', 'பகுப்பாய்வு கிடைக்கவில்லை')}</strong><span>${escapeHtml(error.message || localizeAnalytics('Please try again in a moment.', 'சிறிது நேரத்தில் மீண்டும் முயற்சிக்கவும்.'))}</span>`;
  }
});

document.addEventListener(LANGUAGE_CHANGED_EVENT, () => {
  updateAnalyticsHero();
  updateAnalyticsPanels();
  loadAnalytics().catch(() => {});
});




