import {
  fallbackListOpportunities,
  fallbackGetOpportunityDetail,
  fallbackGetPrepDossier,
  fallbackGetRecommendations,
  fallbackGetNotifications,
  fallbackMarkNotificationRead,
  fallbackTriggerVerificationSync,
} from './fallbackService';

const rawApiUrl = (typeof import.meta !== 'undefined' && import.meta.env && (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL))
  || (typeof import.meta !== 'undefined' && import.meta.env?.PROD ? 'https://govjobbuddy.onrender.com' : '');

const getNormalizedBaseUrl = () => {
  if (!rawApiUrl) return '/api';
  const trimmed = rawApiUrl.trim().replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

const API_BASE_URL = getNormalizedBaseUrl();
const REQUEST_TIMEOUT_MS = 12000;
const CIRCUIT_RESET_MS = 60000;

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'API_ERROR', isNetworkError = false, isRetryable = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.isNetworkError = isNetworkError;
    this.isRetryable = isRetryable;
  }
}

// Circuit Breaker State for Live API vs Verified Local Archive
const circuitState = {
  mode: 'live', // 'live' | 'fallback'
  failures: 0,
  trippedAt: 0,
  lastError: null,
};

const listeners = new Set();

function notifyListeners() {
  const snapshot = getApiConnectionState();
  listeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch (err) {
      console.error('Connection state listener error:', err);
    }
  });
}

export function getApiConnectionState() {
  return {
    mode: circuitState.mode,
    lastError: circuitState.lastError,
    trippedAt: circuitState.trippedAt,
  };
}

export function subscribeApiConnection(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function tripCircuit(reason) {
  circuitState.mode = 'fallback';
  circuitState.trippedAt = Date.now();
  circuitState.lastError = reason;
  notifyListeners();
}

function closeCircuit() {
  if (circuitState.mode !== 'live' || circuitState.failures > 0) {
    circuitState.mode = 'live';
    circuitState.failures = 0;
    circuitState.trippedAt = 0;
    circuitState.lastError = null;
    notifyListeners();
  }
}

function isCircuitOpen() {
  if (circuitState.mode !== 'fallback') return false;
  if (Date.now() - circuitState.trippedAt > CIRCUIT_RESET_MS) {
    // Allow half-open probe
    return false;
  }
  return true;
}

export function resetCircuitAndRetry() {
  closeCircuit();
}

function getAuthToken() {
  try {
    return localStorage.getItem('govjob_auth_token');
  } catch {
    return null;
  }
}

function buildHeaders(extraHeaders = {}, includeAuth = false) {
  const headers = { ...extraHeaders };
  if (includeAuth) {
    const token = getAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }
  return headers;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const externalSignal = options.signal;

  const onExternalAbort = () => controller.abort(externalSignal?.reason);
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort(externalSignal.reason);
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timer = setTimeout(() => controller.abort(new Error('Request timed out')), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

function isTransientFailure(err) {
  if (!err) return false;
  if (err.name === 'AbortError') return true;
  if (err instanceof ApiError) return err.isNetworkError || err.status >= 500;
  return err.name === 'TypeError';
}

/**
 * Execute an HTTP JSON request with timeout, structured ApiError mapping,
 * and optional bounded retry with jitter for idempotent requests.
 */
async function requestJson(endpoint, options = {}, { retries = 0, includeAuth = false } = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  const mergedOptions = {
    ...options,
    headers: buildHeaders(options.headers, includeAuth),
  };

  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetchWithTimeout(url, mergedOptions);
      if (!res.ok) {
        let message = `Request failed with status ${res.status}`;
        try {
          const errorBody = await res.json();
          message = errorBody.detail || errorBody.message || message;
        } catch {
          // Non-JSON error body
        }
        const isServerErr = res.status >= 500;
        throw new ApiError(message, {
          status: res.status,
          code: isServerErr ? 'UPSTREAM_ERROR' : 'CLIENT_ERROR',
          isNetworkError: false,
          isRetryable: isServerErr,
        });
      }

      const dataSource = res.headers.get('X-Data-Source');
      if (dataSource === 'verified-archive') {
        tripCircuit('Live database temporarily unavailable; serving verified archive.');
      } else {
        closeCircuit();
      }
      return await res.json();
    } catch (err) {
      if (options.signal?.aborted) {
        throw err;
      }

      if (err instanceof ApiError) {
        lastErr = err;
      } else if (err.name === 'AbortError') {
        lastErr = new ApiError('Server request timed out. Switching to verified archive if available.', {
          status: 0,
          code: 'TIMEOUT',
          isNetworkError: true,
          isRetryable: true,
        });
      } else {
        lastErr = new ApiError(
          'Cannot connect to GovJobBuddy server. Please ensure the backend is reachable.',
          {
            status: 0,
            code: 'NETWORK_ERROR',
            isNetworkError: true,
            isRetryable: true,
          }
        );
      }

      if (attempt < retries && lastErr.isRetryable) {
        const jitterMs = 250 + Math.floor(Math.random() * 300);
        await new Promise((r) => setTimeout(r, jitterMs));
        continue;
      }
      break;
    }
  }

  throw lastErr;
}

/**
 * Execute an API call with automatic circuit-breaker fallback to verified local archive
 * ONLY for infrastructure failures (network errors, timeouts, 5xx) — never swallowing 4xx validation errors.
 */
async function withVerifiedFallback(liveOperation, fallbackOperation) {
  if (isCircuitOpen()) {
    return fallbackOperation();
  }

  try {
    return await liveOperation();
  } catch (err) {
    if (err?.name === 'AbortError' && !err.isNetworkError) {
      // Caller intentionally aborted (e.g. search changed)
      throw err;
    }
    if (isTransientFailure(err)) {
      tripCircuit(err.message);
      return fallbackOperation();
    }
    throw err;
  }
}

export async function fetchOpportunities(params = {}, { signal } = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      query.append(key, value);
    }
  });

  const queryString = query.toString();
  const endpoint = `/opportunities${queryString ? `?${queryString}` : ''}`;

  return withVerifiedFallback(
    () => requestJson(endpoint, { signal }, { retries: 1 }),
    () => fallbackListOpportunities(params)
  );
}

export async function fetchOpportunityDetail(id, { signal } = {}) {
  if (!id) throw new ApiError('Opportunity ID is required', { status: 400, code: 'VALIDATION_ERROR' });
  return withVerifiedFallback(
    () => requestJson(`/opportunities/${encodeURIComponent(id)}`, { signal }, { retries: 1 }),
    () => {
      const detail = fallbackGetOpportunityDetail(id);
      if (!detail) {
        throw new ApiError('Opportunity not found', { status: 404, code: 'NOT_FOUND' });
      }
      return detail;
    }
  );
}

export async function fetchPreparationDossier(id, { signal } = {}) {
  if (!id) throw new ApiError('Opportunity ID is required', { status: 400, code: 'VALIDATION_ERROR' });
  return withVerifiedFallback(
    () => requestJson(`/opportunities/${encodeURIComponent(id)}/prep`, { signal }, { retries: 1 }),
    () => {
      const dossier = fallbackGetPrepDossier(id);
      if (!dossier) {
        throw new ApiError('Preparation dossier not available for this opportunity', {
          status: 404,
          code: 'NOT_FOUND',
        });
      }
      return dossier;
    }
  );
}

export async function getRecommendations(profileData) {
  const age = Number(profileData?.age);
  if (!profileData || !Number.isFinite(age) || age < 15 || age > 70 || !profileData.education_level) {
    throw new ApiError('Please enter a valid age (15-70) and education level.', {
      status: 400,
      code: 'VALIDATION_ERROR',
    });
  }
  const normalizedProfile = { ...profileData, age: Math.floor(age) };

  return withVerifiedFallback(
    () =>
      requestJson(
        '/recommendations',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(normalizedProfile),
        },
        { retries: 1 }
      ),
    () => fallbackGetRecommendations(normalizedProfile)
  );
}

export async function fetchNotifications() {
  return withVerifiedFallback(
    () => requestJson('/notifications', {}, { retries: 1 }),
    () => fallbackGetNotifications()
  );
}

export async function markNotificationRead(id) {
  if (!id) throw new ApiError('Notification ID is required', { status: 400, code: 'VALIDATION_ERROR' });
  return withVerifiedFallback(
    () =>
      requestJson(`/notifications/${encodeURIComponent(id)}/read`, {
        method: 'POST',
      }),
    () => fallbackMarkNotificationRead(id)
  );
}

export async function triggerVerificationSync() {
  return withVerifiedFallback(
    () =>
      requestJson('/notifications/sync', {
        method: 'POST',
      }),
    () => fallbackTriggerVerificationSync()
  );
}

export async function requestOtp(phone) {
  return requestJson('/auth/otp/request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone }),
  });
}

export async function verifyOtp(phone, otp) {
  return requestJson('/auth/otp/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, otp }),
  });
}

export async function loginWithGoogle(email, name) {
  return requestJson('/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name }),
  });
}

export async function fetchMe() {
  if (!getAuthToken()) return null;
  return requestJson('/auth/me', {}, { includeAuth: true });
}

export async function saveUserProfile(profileData) {
  if (!getAuthToken()) return null;
  return requestJson(
    '/user/profile',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileData),
    },
    { includeAuth: true }
  );
}

export async function toggleUserBookmark(opportunityId) {
  if (!getAuthToken()) return null;
  return requestJson(
    '/user/bookmarks',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ opportunity_id: opportunityId }),
    },
    { includeAuth: true }
  );
}

export async function saveUserPrepProgress(opportunityId, completedTopics, notes) {
  if (!getAuthToken()) return null;
  return requestJson(
    '/user/progress',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        opportunity_id: opportunityId,
        completed_topics: completedTopics,
        notes,
      }),
    },
    { includeAuth: true }
  );
}
