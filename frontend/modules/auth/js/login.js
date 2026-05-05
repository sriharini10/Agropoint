/**
 * AgroPoint – Login Module JS
 */
document.addEventListener('DOMContentLoaded', () => {
  // Opening the login page means the user wants a fresh sign-in.
  session.clearSession();
  renderInlineLanguageSwitcher(
    document.getElementById('authLanguageSwitcher') || document.querySelector('.lang-switcher'),
    { showLabel: false },
  );

  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    Validator.clearErrors();

    const identifier = document.getElementById('emailOrPhone').value.trim();
    const password   = document.getElementById('password').value;

    // Client-side validation
    if (!identifier) return Validator.showError('emailOrPhone', t('auth.validation.email_or_phone_required', 'Email or phone is required'));
    if (!password)   return Validator.showError('password', t('auth.validation.password_required', 'Password is required'));

    try {
      const res = await api.postPublic('/auth/login', { identifier, password });
      session.setToken(res.token);
      session.setUser(res.user);
      if (res.user?.preferredLanguage) {
        await setLanguage(res.user.preferredLanguage, { persist: false });
      }

      // Route based on roles available
      if (res.user.roles && res.user.roles.length > 1) {
        window.location.href = '/frontend/modules/auth/pages/role-selection.html';
      } else {
        const role = res.user.activeRole || res.user.roles?.[0] || 'consumer';
        session.setRole(role);
        window.location.href = role === 'farmer'
          ? '/frontend/modules/farmer/pages/dashboard.html'
          : '/frontend/modules/consumer/pages/dashboard.html';
      }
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
