/**
 * AgroPoint - Forgot Password Module JS
 */
document.addEventListener('DOMContentLoaded', () => {
  session.clearSession();
  renderInlineLanguageSwitcher(
    document.getElementById('authLanguageSwitcher') || document.querySelector('.lang-switcher'),
    { showLabel: false },
  );

  document.getElementById('forgotPasswordForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    Validator.clearErrors();

    const identifier = document.getElementById('resetIdentifier').value.trim();
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmNewPassword').value;

    if (!identifier) return Validator.showError('resetIdentifier', t('auth.validation.email_or_phone_required', 'Email or phone is required'));
    if (!Validator.password.isStrong(newPassword)) return Validator.showError('newPassword', t('auth.validation.password_requirements', 'Password does not meet requirements'));
    if (newPassword !== confirmPassword) return Validator.showError('confirmNewPassword', t('auth.validation.password_mismatch', 'Passwords do not match'));

    try {
      const result = await api.postPublic('/auth/forgot-password', { identifier, newPassword });
      toast.success(result.message || t('auth.password_reset_success', 'Password reset successful'));
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1200);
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
