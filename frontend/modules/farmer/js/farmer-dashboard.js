/**
 * AgroPoint - Farmer Dashboard JS
 */
document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth('farmer')) return;

  const user = session.getUser();
  if (user) {
    const yearsOfExperience = user.yearsOfExperience || user.farmerProfile?.yearsOfExperience || 0;
    const experienceStars = user.experienceStars || user.farmerProfile?.experienceStars || expToStars(yearsOfExperience);
    const farmType = user.farmType || user.farmerProfile?.farmType || '';

    document.getElementById('farmerName').textContent = user.name;
    document.getElementById('expStars').textContent = '*'.repeat(experienceStars);
    document.getElementById('farmType').textContent = farmType;
  }

  try {
    const stats = await api.get('/farmer/dashboard/stats');
    document.getElementById('totalRevenue').textContent = format.currency(stats.totalRevenue || 0);
    document.getElementById('totalOrders').textContent = stats.totalOrders || 0;
    document.getElementById('productsListed').textContent = stats.productsListed || 0;
    document.getElementById('organicCount').textContent = stats.organicCount || 0;
  } catch {
    // Keep the default values when stats are unavailable.
  }

  loadDemandAlerts();
  loadRecentOrders();
  loadRevenueOverview();

  document.addEventListener(LANGUAGE_CHANGED_EVENT, () => {
    loadDemandAlerts();
    loadRecentOrders();
    loadRevenueOverview();
  });
});

async function loadDemandAlerts() {
  const container = document.getElementById('demandAlerts');
  try {
    const alerts = await api.get('/notification/demand-alerts');
    if (!alerts.length) {
      container.innerHTML = `<p class="text-muted">${t('notifications.no_demand_alerts', 'No demand alerts right now.')}</p>`;
      return;
    }
    container.innerHTML = alerts.map((alert) => `
      <div class="demand-alert-item">
        <span class="alert-icon">!</span>
        <div><strong>${alert.cropName}</strong><br><span class="text-muted" style="font-size:13px;">${alert.message}</span></div>
      </div>
    `).join('');
  } catch {
    container.innerHTML = `<p class="text-muted">${t('notifications.no_demand_alerts', 'No demand alerts right now.')}</p>`;
  }
}

async function loadRecentOrders() {
  const container = document.getElementById('recentOrders');
  const localizeStatus = (english, tamil) => (getCurrentLanguage() === 'ta' ? tamil : english);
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
  const getLocalizedProductName = (order = {}) => {
    if (getCurrentLanguage() !== 'ta') return order.itemName || t('order.order_item', 'Order Item');
    if (order.itemNameTa) return order.itemNameTa;
    const normalizedName = String(order.itemName || '').trim().toLowerCase();
    return tamilCropNameMap[normalizedName] || order.itemName || t('order.order_item', 'Order Item');
  };
  const statusLabels = {
    pending: localizeStatus('Pending', '\u0ba8\u0bbf\u0bb2\u0bc1\u0bb5\u0bc8\u0baf\u0bbf\u0bb2\u0bcd'),
    confirmed: localizeStatus('Confirmed', '\u0b89\u0bb1\u0bc1\u0ba4\u0bbf\u0baa\u0bcd\u0baa\u0b9f\u0bc1\u0ba4\u0bcd\u0ba4\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f\u0ba4\u0bc1'),
    packed: localizeStatus('Packed', '\u0baa\u0bc6\u0ba4\u0bbf \u0b9a\u0bc6\u0baf\u0bcd\u0baf\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f\u0ba4\u0bc1'),
    shipped: localizeStatus('Shipped', '\u0b85\u0ba9\u0bc1\u0baa\u0bcd\u0baa\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f\u0ba4\u0bc1'),
    delivered: localizeStatus('Delivered', '\u0bb5\u0bb4\u0b99\u0bcd\u0b95\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f\u0ba4\u0bc1'),
    cancelled: localizeStatus('Cancelled', '\u0bb0\u0ba4\u0bcd\u0ba4\u0bc1 \u0b9a\u0bc6\u0baf\u0bcd\u0baf\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f\u0ba4\u0bc1'),
  };
  try {
    const orders = await api.get('/order/farmer/recent');
    if (!orders.length) {
      container.innerHTML = `<p class="text-muted">${t('order.no_orders_yet', 'No orders yet.')}</p>`;
      return;
    }
    container.innerHTML = orders.slice(0, 5).map((order) => `
      <div class="order-item">
        <div>
          <strong>${getLocalizedProductName(order)}</strong><br>
          <span class="text-muted" style="font-size:13px;">${order.consumerName} · ${format.date(order.createdAt)}</span>
        </div>
        <div style="text-align:right;">
          <div>${format.currency(order.totalAmount)}</div>
          <span class="status-badge status-${order.status}">${statusLabels[order.status] || order.status}</span>
        </div>
      </div>
    `).join('');
  } catch {
    container.innerHTML = `<p class="text-muted">${t('order.no_orders_yet', 'No orders yet.')}</p>`;
  }
}

async function loadRevenueOverview() {
  const canvas = document.getElementById('miniRevenueChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const parentWidth = canvas.parentElement?.clientWidth || 640;
  const cssHeight = 120;

  canvas.width = parentWidth * (window.devicePixelRatio || 1);
  canvas.height = cssHeight * (window.devicePixelRatio || 1);
  canvas.style.width = `${parentWidth}px`;
  canvas.style.height = `${cssHeight}px`;
  ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);

  const drawEmptyState = (message) => {
    ctx.clearRect(0, 0, parentWidth, cssHeight);
    ctx.fillStyle = '#6b7280';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(message, parentWidth / 2, cssHeight / 2);
  };

  try {
    const monthly = await api.get('/analytics/farmer/monthly');
    const points = Array.isArray(monthly) ? monthly.slice(-6) : [];

    if (!points.length || points.every((item) => Number(item.revenue || 0) === 0)) {
      drawEmptyState(t('analytics.no_revenue_data', 'No revenue data yet'));
      return;
    }

    const maxRevenue = Math.max(...points.map((item) => Number(item.revenue || 0)), 1);
    const chartHeight = 74;
    const chartBottom = 86;
    const barWidth = Math.max(18, Math.min(34, Math.floor((parentWidth - 48) / (points.length * 1.8))));
    const gap = Math.max(10, Math.floor((parentWidth - 32 - (barWidth * points.length)) / Math.max(points.length - 1, 1)));
    const startX = 16;

    ctx.clearRect(0, 0, parentWidth, cssHeight);

    ctx.strokeStyle = '#d7e6d8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(12, chartBottom + 0.5);
    ctx.lineTo(parentWidth - 12, chartBottom + 0.5);
    ctx.stroke();

    points.forEach((item, index) => {
      const revenue = Number(item.revenue || 0);
      const profit = Number(item.profit || 0);
      const barHeight = Math.max(8, (revenue / maxRevenue) * chartHeight);
      const x = startX + (index * (barWidth + gap));
      const y = chartBottom - barHeight;

      ctx.fillStyle = '#e8f5e9';
      ctx.beginPath();
      ctx.roundRect(x, chartBottom - chartHeight, barWidth, chartHeight, 10);
      ctx.fill();

      ctx.fillStyle = '#2e7d32';
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barHeight, 10);
      ctx.fill();

      ctx.fillStyle = '#183a1d';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.label || '', x + (barWidth / 2), chartBottom + 16);

      ctx.fillStyle = '#ef6c00';
      ctx.font = '10px sans-serif';
      ctx.fillText(`P ${Math.round(profit)}`, x + (barWidth / 2), 12);
    });
  } catch {
    drawEmptyState(t('analytics.unable_to_load_revenue', 'Unable to load revenue overview'));
  }
}
