/**
 * AgroPoint - User Module JS
 */
let currentUserData = null;
let currentIsSettingsPage = false;

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  const content = document.getElementById('contentArea');
  const isSettingsPage = window.location.pathname.endsWith('/settings.html');
  currentIsSettingsPage = isSettingsPage;

  try {
    const me = await api.get('/auth/me');
    session.setUser(me);
    currentUserData = me;
    renderUserPage(content, me, isSettingsPage);
  } catch (error) {
    const me = session.getUser();
    if (!me) {
      content.innerHTML = `<p class="text-muted">${t('user.unable_to_load', `Unable to load ${isSettingsPage ? 'settings' : 'profile'} right now.`)}</p>`;
      return;
    }
    currentUserData = me;
    renderUserPage(content, me, isSettingsPage);
  }

  document.addEventListener(LANGUAGE_CHANGED_EVENT, () => {
    if (currentUserData) renderUserPage(content, currentUserData, currentIsSettingsPage);
  });
});

function renderUserPage(content, me, isSettingsPage) {
  content.innerHTML = isSettingsPage ? renderSettings(me) : renderProfile(me);
  if (isSettingsPage) attachSettingsHandlers(me);
  else renderInlineLanguageSwitcher(document.getElementById('profileLanguageSwitcher'));
}

function renderProfile(me) {
  const roles = me.roles || [];
  const isFarmer = roles.includes('farmer');
  const isConsumer = roles.includes('consumer');
  const starCount = me.experienceStars || expToStars(me.yearsOfExperience || 0);
  const stars = '?'.repeat(starCount) + '?'.repeat(5 - starCount);
  const savedFarmers = me.savedFarmers || me.consumerProfile?.savedFarmers || [];
  const consumerAddress = me.address || me.consumerProfile?.address || {};

  return `
    <div class="card mt-md">
      <div class="card-body">
        <div id="profileLanguageSwitcher" style="display:flex;justify-content:flex-end;"></div>
        <div class="user-profile-hero">
          <div class="user-profile-hero__avatar">
            ${me.profilePhoto || me.farmerProfile?.profilePhoto
              ? `<img src="${me.profilePhoto || me.farmerProfile?.profilePhoto}" alt="${me.name}" style="width:100%;height:100%;object-fit:cover;">`
              : (me.name || 'A').charAt(0).toUpperCase()}
          </div>
          <div>
            <h2>${me.name}</h2>
            <p class="text-muted mt-sm">${t('user.role_label', 'Role')}: ${(session.getRole() || me.activeRole || 'consumer').toUpperCase()}</p>
            <div class="user-profile-tags mt-sm">
              ${isFarmer ? `
                <span class="user-profile-tag">${(me.farmType || 'mixed').toUpperCase()}</span>
                <span class="user-profile-tag">${stars}</span>
                <span class="user-profile-tag">${t('user.rating_value', '{{value}} / 5 rating', { value: Number(me.rating || 0).toFixed(1) })}</span>
                <span class="user-profile-tag">${t('user.review_count', '{{count}} reviews', { count: Number(me.totalReviews || 0) })}</span>
              ` : ''}
              ${isConsumer ? `
                <span class="user-profile-tag">${(me.preferences || me.consumerProfile?.preferences || []).join(', ') || t('user.no_preferences', 'No preferences yet')}</span>
                <span class="user-profile-tag">${t('user.saved_farmers_count', '{{count}} saved farmers', { count: savedFarmers.length })}</span>
              ` : ''}
            </div>
          </div>
        </div>
        <div class="mt-md">
          <p><strong>${t('auth.email', 'Email')}:</strong> ${me.email || '-'}</p>
          <p><strong>${t('auth.phone', 'Phone')}:</strong> ${me.phone || '-'}</p>
          <p><strong>${t('auth.city', 'City')}:</strong> ${me.location?.city || '-'}</p>
          <p><strong>${t('auth.state', 'State')}:</strong> ${me.location?.state || '-'}</p>
          <p><strong>${t('auth.pincode', 'Pincode')}:</strong> ${me.location?.pincode || '-'}</p>
          <p><strong>${t('user.available_roles', 'Available Roles')}:</strong> ${roles.join(', ')}</p>
          ${isFarmer ? `
            <p><strong>${t('user.farmer_id', 'Farmer ID')}:</strong> ${me.farmerId || me.farmerProfile?.farmerId || me.farmerProfile?._id || '-'}</p>
            <p><strong>${t('farmer.experience_years', 'Years of Experience')}:</strong> ${Number(me.yearsOfExperience || 0)}</p>
            <p><strong>${t('farmer.experience_stars', 'Experience Stars')}:</strong> ${stars}</p>
            <p><strong>${t('user.farm_type', 'Farm Type')}:</strong> ${me.farmType || 'mixed'}</p>
            <p><strong>${t('user.bio', 'Bio')}:</strong> ${me.bio || me.farmerProfile?.bio || '-'}</p>
          ` : ''}
          ${isConsumer ? `
            <p><strong>${t('user.consumer_id', 'Consumer ID')}:</strong> ${me.consumerId || me.consumerProfile?.consumerId || me.consumerProfile?._id || '-'}</p>
            <p><strong>${t('user.preferences', 'Preferences')}:</strong> ${(me.preferences || me.consumerProfile?.preferences || []).join(', ') || '-'}</p>
            <p><strong>${t('user.saved_farmers', 'Saved Farmers')}:</strong> ${savedFarmers.length}</p>
            <p><strong>${t('user.address', 'Address')}:</strong> ${[consumerAddress.address, consumerAddress.city, consumerAddress.state, consumerAddress.pincode].filter(Boolean).join(', ') || '-'}</p>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function renderSettings(me) {
  const roles = Array.isArray(me.roles) ? me.roles : [];
  const isFarmer = roles.includes('farmer');
  const isConsumer = roles.includes('consumer');
  const savedFarmers = me.savedFarmers || me.consumerProfile?.savedFarmers || [];
  const consumerAddress = me.address || me.consumerProfile?.address || {};

  return `
    <div class="card mt-md">
      <div class="card-body">
        <h2>${t('user.account_settings', 'Account Settings')}</h2>
        <p class="text-muted mt-sm">${t('user.account_settings_description', 'Manage your current AgroPoint preferences.')}</p>
        <div class="mt-md">
          <p><strong>${t('user.preferred_language', 'Preferred Language')}:</strong> ${(me.preferredLanguage || 'en').toUpperCase()}</p>
          <p><strong>${t('user.active_role', 'Active Role')}:</strong> ${(session.getRole() || me.activeRole || 'consumer').toUpperCase()}</p>
          <p><strong>${t('user.available_roles', 'Available Roles')}:</strong> ${roles.length ? roles.map((role) => role.toUpperCase()).join(', ') : 'CONSUMER'}</p>
          <p><strong>${t('user.account_status', 'Account Status')}:</strong> ${me.isActive === false ? t('user.inactive', 'Inactive') : t('user.active', 'Active')}</p>
          <p><strong>${t('user.verified', 'Verified')}:</strong> ${me.isVerified ? t('common.yes', 'Yes') : t('common.no', 'No')}</p>
        </div>
        <div class="mt-md" id="settingsLanguageSwitcher"></div>
      </div>
    </div>
    ${isFarmer ? `
      <div class="card mt-md">
        <div class="card-body">
          <h2>${t('user.farmer_profile', 'Farmer Profile')}</h2>
          <p class="text-muted mt-sm">${t('user.farmer_profile_description', 'Manage the trust details consumers see on your profile.')}</p>
          <form id="farmerProfileForm" class="mt-md">
            <div class="form-group">
              <label class="form-label">${t('farmer.experience_years', 'Years of Experience')}</label>
              <input type="number" id="farmerYearsOfExperience" class="form-input" min="0" value="${Number(me.yearsOfExperience || 0)}">
            </div>
            <div class="form-group">
              <label class="form-label">${t('user.farm_type', 'Farm Type')}</label>
              <select id="farmerFarmType" class="form-select">
                ${['organic', 'crops', 'dairy', 'mixed', 'horticulture', 'others'].map((type) => `
                  <option value="${type}" ${String(me.farmType || 'mixed') === type ? 'selected' : ''}>${type}</option>
                `).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">${t('user.profile_photo_url', 'Profile Photo URL')}</label>
              <input type="url" id="farmerProfilePhoto" class="form-input" value="${me.farmerProfile?.profilePhoto || me.profilePhoto || ''}" placeholder="https://example.com/photo.jpg">
            </div>
            <div class="form-group">
              <label class="form-label">${t('user.bio', 'Bio')}</label>
              <textarea id="farmerBio" class="form-textarea" maxlength="500" placeholder="${t('user.bio_placeholder', 'Tell consumers about your farm, methods, and experience.')}">${me.bio || me.farmerProfile?.bio || ''}</textarea>
            </div>
            <div class="user-profile-tags mt-sm">
              <span class="user-profile-tag">${t('user.stars_auto_update', 'Stars update automatically from experience years')}</span>
              <span class="user-profile-tag">1-3y ? | 4-7y ?? | 8-12y ??? | 13-19y ???? | 20+y ?????</span>
            </div>
            <div class="mt-md">
              <button type="submit" class="btn btn-primary">${t('user.save_farmer_profile', 'Save Farmer Profile')}</button>
            </div>
          </form>
        </div>
      </div>
    ` : ''}
    ${isConsumer ? `
      <div class="card mt-md">
        <div class="card-body">
          <h2>${t('user.consumer_profile', 'Consumer Profile')}</h2>
          <p class="text-muted mt-sm">${t('user.consumer_profile_description', 'Save trusted farmers, set your interests, and keep your delivery address ready.')}</p>
          <form id="consumerProfileForm" class="mt-md">
            <div class="form-group">
              <label class="form-label">${t('user.preferences', 'Preferences')}</label>
              <input type="text" id="consumerPreferences" class="form-input" value="${(me.preferences || me.consumerProfile?.preferences || []).join(', ')}" placeholder="${t('user.preferences_placeholder', 'organic, local, vegetables')}">
            </div>
            <div class="form-group">
              <label class="form-label">${t('user.address_label', 'Address Label')}</label>
              <input type="text" id="consumerAddressLabel" class="form-input" value="${consumerAddress.label || ''}" placeholder="${t('user.address_label_placeholder', 'Home, Office, Farm pickup')}">
            </div>
            <div class="form-group">
              <label class="form-label">${t('user.address', 'Address')}</label>
              <textarea id="consumerAddress" class="form-textarea" placeholder="${t('user.address_placeholder', 'House / street / landmark')}">${consumerAddress.address || ''}</textarea>
            </div>
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label">${t('auth.city', 'City')}</label>
                <input type="text" id="consumerCity" class="form-input" value="${consumerAddress.city || ''}">
              </div>
              <div class="form-group">
                <label class="form-label">${t('auth.state', 'State')}</label>
                <input type="text" id="consumerState" class="form-input" value="${consumerAddress.state || ''}">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">${t('auth.pincode', 'Pincode')}</label>
              <input type="text" id="consumerPincode" class="form-input" value="${consumerAddress.pincode || ''}">
            </div>
            <div class="mt-md">
              <button type="submit" class="btn btn-primary">${t('user.save_consumer_profile', 'Save Consumer Profile')}</button>
            </div>
          </form>
          <div class="mt-md">
            <h3>${t('user.saved_farmers', 'Saved Farmers')}</h3>
            <div class="user-saved-farmers mt-sm">
              ${savedFarmers.length
                ? savedFarmers.map((farmer) => `
                  <div class="user-saved-farmer">
                    <strong>${farmer.name}</strong>
                    <span>${[farmer.location?.city, farmer.location?.state].filter(Boolean).join(', ') || t('user.location_unavailable', 'Location unavailable')}</span>
                  </div>
                `).join('')
                : `<p class="text-muted">${t('user.no_saved_farmers', 'No trusted farmers saved yet.')}</p>`}
            </div>
          </div>
        </div>
      </div>
    ` : ''}
  `;
}

function attachSettingsHandlers(me) {
  renderInlineLanguageSwitcher(document.getElementById('settingsLanguageSwitcher'));

  const farmerForm = document.getElementById('farmerProfileForm');
  if (farmerForm) {
    farmerForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const payload = {
        yearsOfExperience: Number(document.getElementById('farmerYearsOfExperience').value) || 0,
        farmType: document.getElementById('farmerFarmType').value,
        profilePhoto: document.getElementById('farmerProfilePhoto').value.trim(),
        bio: document.getElementById('farmerBio').value.trim(),
      };

      try {
        const result = await api.patch('/farmer/me/profile', payload);
        const updated = {
          ...me,
          farmerProfile: result.profile,
          yearsOfExperience: result.profile?.yearsOfExperience || 0,
          experienceStars: result.profile?.experienceStars || 1,
          farmType: result.profile?.farmType || 'mixed',
          bio: result.profile?.bio || '',
          profilePhoto: result.profile?.profilePhoto || me.profilePhoto || '',
          rating: Number(result.profile?.rating || 0),
          totalReviews: Number(result.profile?.totalReviews || 0),
          farmerId: result.farmerId,
        };
        currentUserData = updated;
        session.setUser(updated);
        toast.success(t('user.farmer_profile_updated', 'Farmer profile updated successfully.'));
        renderUserPage(document.getElementById('contentArea'), updated, true);
      } catch (error) {
        toast.error(error.message || t('user.unable_to_update_farmer_profile', 'Unable to update farmer profile.'));
      }
    });
  }

  const consumerForm = document.getElementById('consumerProfileForm');
  if (consumerForm) {
    consumerForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const payload = {
        preferences: document.getElementById('consumerPreferences').value,
        address: {
          label: document.getElementById('consumerAddressLabel').value.trim(),
          address: document.getElementById('consumerAddress').value.trim(),
          city: document.getElementById('consumerCity').value.trim(),
          state: document.getElementById('consumerState').value.trim(),
          pincode: document.getElementById('consumerPincode').value.trim(),
        },
      };

      try {
        const result = await api.patch('/consumer/me/profile', payload);
        const updated = {
          ...me,
          consumerProfile: result.profile,
          consumerId: result.consumerId,
          preferences: result.profile?.preferences || [],
          savedFarmers: result.profile?.savedFarmers || [],
          address: result.profile?.address || {},
        };
        currentUserData = updated;
        session.setUser(updated);
        toast.success(t('user.consumer_profile_updated', 'Consumer profile updated successfully.'));
        renderUserPage(document.getElementById('contentArea'), updated, true);
      } catch (error) {
        toast.error(error.message || t('user.unable_to_update_consumer_profile', 'Unable to update consumer profile.'));
      }
    });
  }
}

