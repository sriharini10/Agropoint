const paymentState = {
  payments: [],
  filter: 'all',
};

const escapeHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  await renderPaymentPage();
});

async function renderPaymentPage() {
  const container = document.getElementById('contentArea');

  try {
    paymentState.payments = await api.get(`/payment${paymentState.filter !== 'all' ? `?scope=${encodeURIComponent(paymentState.filter)}` : ''}`);
  } catch (error) {
    container.innerHTML = '<p class="text-muted">Unable to load payment history.</p>';
    return;
  }

  if (!Array.isArray(paymentState.payments) || !paymentState.payments.length) {
    container.innerHTML = `
      <div class="card mt-md">
        <div class="card-body">
          <h2>Payment History</h2>
          <p class="text-muted">No payment transactions are available yet.</p>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <section class="card mt-md">
      <div class="card-body">
        <div class="payment-toolbar">
          <div>
            <h2>Payment History</h2>
            <p class="text-muted">Track checkout, split farmer payouts, rental transactions, refunds, and invoices.</p>
          </div>
          <select id="paymentFilter" class="form-select payment-filter">
            <option value="all" ${paymentState.filter === 'all' ? 'selected' : ''}>All</option>
            <option value="paid" ${paymentState.filter === 'paid' ? 'selected' : ''}>Paid</option>
            <option value="pending" ${paymentState.filter === 'pending' ? 'selected' : ''}>Pending</option>
            <option value="refunded" ${paymentState.filter === 'refunded' ? 'selected' : ''}>Refunded</option>
            <option value="cancelled" ${paymentState.filter === 'cancelled' ? 'selected' : ''}>Cancelled</option>
          </select>
        </div>
        <div class="payment-list mt-md">
          ${paymentState.payments.map((payment) => `
            <article class="payment-card">
              <div class="payment-card__header">
                <div>
                  <h3>${escapeHtml(payment.paymentId || payment.invoiceNumber || 'Payment')}</h3>
                  <p class="text-muted">${format.date(payment.createdAt)} ${format.time(payment.createdAt)}</p>
                </div>
                <span class="badge badge-info">${escapeHtml(payment.status || 'pending')}</span>
              </div>
              <p><strong>${format.currency(payment.amount || 0)}</strong> via ${escapeHtml((payment.method || '').toUpperCase())}</p>
              <p class="text-muted">Transaction ID: ${escapeHtml(payment.transactionId || '-')}</p>
              <p class="text-muted">Order: ${escapeHtml(payment.orderId || '-')}${payment.rentalOrderId ? ` | Rental: ${escapeHtml(payment.rentalOrderId)}` : ''}</p>
              <p class="text-muted">Invoice: ${escapeHtml(payment.invoiceNumber || '-')}</p>
              ${Array.isArray(payment.splitPayments) && payment.splitPayments.length ? `
                <div class="payment-splits">
                  <p><strong>Split Payments</strong></p>
                  ${payment.splitPayments.map((split) => `
                    <div class="payment-split-row">
                      <span>${escapeHtml(split.farmerName || 'Farmer')}</span>
                      <span>${format.currency(split.amount || 0)} • ${escapeHtml(split.releaseStatus || 'held')}</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
              ${payment.refund?.amount ? `<p class="text-muted">Refunded: ${format.currency(payment.refund.amount)} (${escapeHtml(payment.refund.reason || 'Refund')})</p>` : ''}
              <div class="flex gap-sm mt-sm">
                <button type="button" class="btn btn-secondary btn-sm" data-view-invoice="${escapeHtml(payment.id || payment._id || '')}">View Invoice</button>
                ${payment.status === 'paid' || payment.status === 'pending' ? `<button type="button" class="btn btn-danger btn-sm" data-refund-payment="${escapeHtml(payment.id || payment._id || '')}">Refund / Cancel</button>` : ''}
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;

  document.getElementById('paymentFilter')?.addEventListener('change', async (event) => {
    paymentState.filter = event.target.value;
    await renderPaymentPage();
  });

  container.querySelectorAll('[data-view-invoice]').forEach((button) => {
    button.addEventListener('click', async () => {
      await viewInvoice(button.dataset.viewInvoice);
    });
  });

  container.querySelectorAll('[data-refund-payment]').forEach((button) => {
    button.addEventListener('click', async () => {
      await refundPayment(button.dataset.refundPayment);
    });
  });
}

async function viewInvoice(paymentId) {
  try {
    const payment = await api.get(`/payment/${paymentId}`);
    const invoice = payment.invoice || {};
    const invoiceWindow = window.open('', '_blank', 'width=760,height=720');
    if (!invoiceWindow) {
      toast.warning('Popup blocked. Please allow popups to view invoice.');
      return;
    }

    invoiceWindow.document.write(`
      <html>
      <head>
        <title>${escapeHtml(invoice.invoiceNumber || 'Invoice')}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; color: #243024; }
          h1 { margin-bottom: 6px; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; }
          th, td { border: 1px solid #d9e3d4; padding: 10px; text-align: left; }
          .muted { color: #647067; }
        </style>
      </head>
      <body>
        <h1>AgroPoint Invoice</h1>
        <p class="muted">${escapeHtml(invoice.invoiceNumber || '')}</p>
        <p>Payment ID: ${escapeHtml(invoice.paymentId || '')}</p>
        <p>Transaction ID: ${escapeHtml(invoice.transactionId || '')}</p>
        <p>Customer: ${escapeHtml(invoice.customer?.name || '')} ${invoice.customer?.email ? `(${escapeHtml(invoice.customer.email)})` : ''}</p>
        <p>Status: ${escapeHtml(invoice.status || '')}</p>
        <table>
          <thead>
            <tr><th>Item</th><th>Quantity</th><th>Unit</th><th>Rate</th><th>Subtotal</th></tr>
          </thead>
          <tbody>
            ${(invoice.lines || []).map((line) => `
              <tr>
                <td>${escapeHtml(line.name || '')}</td>
                <td>${escapeHtml(line.quantity || '')}</td>
                <td>${escapeHtml(line.unit || '')}</td>
                <td>${escapeHtml(format.currency(line.rate || 0))}</td>
                <td>${escapeHtml(format.currency(line.subtotal || 0))}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <h3>Total: ${escapeHtml(format.currency(invoice.amount || 0))}</h3>
      </body>
      </html>
    `);
    invoiceWindow.document.close();
  } catch (error) {
    toast.error(error.message || 'Unable to load invoice.');
  }
}

async function refundPayment(paymentId) {
  try {
    await api.put(`/payment/${paymentId}`, { status: 'refunded', refundReason: 'User requested refund' });
    toast.success('Refund processed successfully.');
    await renderPaymentPage();
  } catch (error) {
    toast.error(error.message || 'Unable to refund payment.');
  }
}
