/**
 * AgroPoint – Form Validation Library
 */

const Validator = {
  /* Email */
  isEmail: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  /* Phone – 10 digit Indian */
  isPhone: (v) => /^[6-9]\d{9}$/.test(v),
  /* Password rules */
  password: {
    minLength:  (v) => v.length >= 6,
    hasUpper:   (v) => /[A-Z]/.test(v),
    hasLower:   (v) => /[a-z]/.test(v),
    hasNumber:  (v) => /\d/.test(v),
    isStrong:   (v) => v.length >= 6 && /[A-Z]/.test(v) && /[a-z]/.test(v) && /\d/.test(v),
  },
  /* Required */
  required: (v) => v !== null && v !== undefined && String(v).trim() !== '',
  /* Min / Max */
  min:  (v, n) => Number(v) >= n,
  max:  (v, n) => Number(v) <= n,
  /* Pincode */
  isPincode: (v) => /^\d{6}$/.test(v),

  /**
   * Validate a full form schema
   * schema = { fieldName: [{ rule: fn, message: string }] }
   */
  validateForm(data, schema) {
    const errors = {};
    for (const [field, rules] of Object.entries(schema)) {
      for (const { rule, message } of rules) {
        if (!rule(data[field])) { errors[field] = message; break; }
      }
    }
    return errors; // empty = valid
  },

  /** Attach real-time password checklist to a form */
  attachPasswordChecklist(inputId, checklistId) {
    const input = document.getElementById(inputId);
    const list  = document.getElementById(checklistId);
    if (!input || !list) return;

    const checks = [
      { id: 'chk-len',   fn: (v) => v.length >= 6,  label: t('auth.password_rules.min_length', 'At least 6 characters') },
      { id: 'chk-upper', fn: (v) => /[A-Z]/.test(v), label: t('auth.password_rules.uppercase', '1 uppercase letter') },
      { id: 'chk-lower', fn: (v) => /[a-z]/.test(v), label: t('auth.password_rules.lowercase', '1 lowercase letter') },
      { id: 'chk-num',   fn: (v) => /\d/.test(v),    label: t('auth.password_rules.number', '1 number') },
    ];

    list.innerHTML = checks.map(c =>
      `<li id="${c.id}" style="color:#888;font-size:13px;list-style:none;">✗ ${c.label}</li>`
    ).join('');

    input.addEventListener('input', () => {
      checks.forEach(c => {
        const li = document.getElementById(c.id);
        const ok = c.fn(input.value);
        li.style.color = ok ? '#2E7D32' : '#888';
        li.textContent = (ok ? '✔' : '✗') + ' ' + c.label;
      });
    });
  },

  /** Show field-level error */
  showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    let err = field.parentElement.querySelector('.field-error');
    if (!err) { err = document.createElement('span'); err.className = 'field-error'; err.style.cssText = 'color:#E53935;font-size:12px;margin-top:4px;display:block;'; field.parentElement.appendChild(err); }
    err.textContent = message;
    field.style.borderColor = '#E53935';
  },

  clearErrors() {
    document.querySelectorAll('.field-error').forEach(e => e.remove());
    document.querySelectorAll('.form-input').forEach(i => i.style.borderColor = '');
  },
};
