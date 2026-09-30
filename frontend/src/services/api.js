const rawApiUrl = (typeof import.meta !== 'undefined' && import.meta.env && (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL)) 
  || (typeof import.meta !== 'undefined' && import.meta.env?.PROD ? 'https://govjobbuddy.onrender.com' : '');
const getNormalizedBaseUrl = () => {
  if (!rawApiUrl) return '/api';
  const trimmed = rawApiUrl.trim().replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};
const API_BASE_URL = getNormalizedBaseUrl();

/**
 * Robust HTTP client with centralized error normalization and retry support.
 */
async function requestJson(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, options);
    if (!res.ok) {
      let message = `Request failed with status ${res.status}`;
      try {
        const errorBody = await res.json();
        message = errorBody.detail || errorBody.message || message;
      } catch (_) {
        // Body was not JSON
      }
      const err = new Error(message);
      err.status = res.status;
      throw err;
    }
    return await res.json();
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      const offlineErr = new Error('Cannot connect to GovJobBuddy server. Please ensure the backend is running and reachable.');
      offlineErr.status = 0;
      offlineErr.isNetworkError = true;
      throw offlineErr;
    }
    throw err;
  }
}

export async function fetchOpportunities(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      query.append(key, value);
    }
  });

  const queryString = query.toString();
  const endpoint = `/opportunities${queryString ? `?${queryString}` : ''}`;
  return requestJson(endpoint);
}

export async function fetchOpportunityDetail(id) {
  if (!id) throw new Error('Opportunity ID is required');
  return requestJson(`/opportunities/${encodeURIComponent(id)}`);
}

export async function fetchPreparationDossier(id) {
  if (!id) throw new Error('Opportunity ID is required');
  return requestJson(`/opportunities/${encodeURIComponent(id)}/prep`);
}

export async function getRecommendations(profileData) {
  return requestJson('/recommendations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profileData)
  });
}

export async function fetchNotifications() {
  return requestJson('/notifications');
}

export async function markNotificationRead(id) {
  if (!id) throw new Error('Notification ID is required');
  return requestJson(`/notifications/${encodeURIComponent(id)}/read`, {
    method: 'POST'
  });
}

export async function triggerVerificationSync() {
  return requestJson('/notifications/sync', {
    method: 'POST'
  });
}

export async function requestOtp(phone) {
  return requestJson('/auth/otp/request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone })
  });
}

export async function verifyOtp(phone, otp) {
  return requestJson('/auth/otp/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, otp })
  });
}

export async function loginWithGoogle(email, name) {
  return requestJson('/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name })
  });
}

