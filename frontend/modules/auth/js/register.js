/**
 * AgroPoint – Register Module JS
 */
document.addEventListener('DOMContentLoaded', () => {
  session.clearSession();
  renderInlineLanguageSwitcher(document.querySelector('.lang-switcher'), { showLabel: false });
  // Role toggle – show/hide farmer fields
  document.querySelectorAll('input[name="role"]').forEach(radio => {
    radio.addEventListener('change', () => {
      document.getElementById('farmerFields').style.display =
        radio.value === 'farmer' ? 'block' : 'none';
    });
  });

  // Password checklist
  Validator.attachPasswordChecklist('regPassword', 'passwordChecklist');

  document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    Validator.clearErrors();

    const role     = document.querySelector('input[name="role"]:checked')?.value || 'consumer';
    const name     = document.getElementById('regName').value.trim();
    const email    = document.getElementById('regEmail').value.trim();
    const phone    = document.getElementById('regPhone').value.trim();
    const city     = document.getElementById('regCity').value.trim();
    const state    = document.getElementById('regState').value.trim();
    const pincode  = document.getElementById('regPincode').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirm  = document.getElementById('regConfirmPassword').value;

    // Validations
    if (!Validator.required(name))       return Validator.showError('regName', t('auth.validation.name_required', 'Name is required'));
    if (!Validator.isEmail(email))       return Validator.showError('regEmail', t('auth.validation.valid_email_required', 'Valid email required'));
    if (!Validator.isPhone(phone))       return Validator.showError('regPhone', t('auth.validation.valid_phone_required', 'Valid 10-digit phone required'));
    if (!Validator.required(city))       return Validator.showError('regCity', t('auth.validation.city_required', 'City is required'));
    if (!Validator.isPincode(pincode))   return Validator.showError('regPincode', t('auth.validation.valid_pincode_required', '6-digit pincode required'));
    if (!Validator.password.isStrong(password)) return Validator.showError('regPassword', t('auth.validation.password_requirements', 'Password does not meet requirements'));
    if (password !== confirm)            return Validator.showError('regConfirmPassword', t('auth.validation.password_mismatch', 'Passwords do not match'));

    const payload = {
      name,
      email,
      phone,
      password,
      role,
      preferredLanguage: getCurrentLanguage(),
      region: 'IN',
      location: { city, state, pincode },
    };
    if (role === 'farmer') {
      payload.yearsOfExperience = Number(document.getElementById('regExperience').value) || 0;
      payload.farmType = document.getElementById('regFarmType').value;
    }

    try {
      await api.postPublic('/auth/register', payload);
      toast.success(t('auth.registration_success', 'Registration successful! Please login.'));
      setTimeout(() => window.location.href = 'login.html', 1500);
    } catch (err) {
      document.getElementById('alertBox').innerHTML =
        `<div class="alert alert-error">${err.message}</div>`;
    }
  });
});

function togglePassword(id) {
  const el = document.getElementById(id);
  el.type = el.type === 'password' ? 'text' : 'password';
}

