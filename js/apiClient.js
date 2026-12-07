/**
 * BODYVERSE - Frontend REST API Client
 * Connects automatically to the Python + SQLite backend when hosted on the backend server
 * or configured via a custom Backend URL, and falls back gracefully to LocalStorage offline.
 */

window.BodyverseAPI = (function () {
  const API_URL_KEY = 'bodyverse_api_url';
  const PROFILE_ID_KEY = 'bodyverse_profile_id';

  function getSavedApiUrl() {
    try {
      return (localStorage.getItem(API_URL_KEY) || '').trim().replace(/\/+$/, '');
    } catch (e) {
      return '';
    }
  }

  function setSavedApiUrl(url) {
    try {
      const cleaned = (url || '').trim().replace(/\/+$/, '');
      if (cleaned) {
        localStorage.setItem(API_URL_KEY, cleaned);
      } else {
        localStorage.removeItem(API_URL_KEY);
      }
      return cleaned;
    } catch (e) {
      return '';
    }
  }

  function getProfileId() {
    try {
      return localStorage.getItem(PROFILE_ID_KEY) || 'default';
    } catch (e) {
      return 'default';
    }
  }

  function setProfileId(id) {
    try {
      const clean = (id || 'default').trim() || 'default';
      localStorage.setItem(PROFILE_ID_KEY, clean);
      return clean;
    } catch (e) {
      return 'default';
    }
  }

  function getBaseUrl() {
    const custom = getSavedApiUrl();
    if (custom) return custom;
    if (typeof window === 'undefined' || !window.location) return '';
    const host = window.location.hostname || '';
    const proto = window.location.protocol || '';
    // Only probe same-origin /api when served via http(s) and NOT on static GitHub Pages
    if ((proto === 'http:' || proto === 'https:') && !host.endsWith('github.io')) {
      return '';
    }
    return null;
  }

  async function request(path, options = {}) {
    const base = getBaseUrl();
    if (base === null) return { ok: false, offline: true };

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 3500) : null;

    try {
      const res = await fetch(`${base}${path}`, {
        ...options,
        signal: controller ? controller.signal : undefined,
        headers: {
          'Content-Type': 'application/json',
          'X-Profile-Id': getProfileId(),
          ...(options.headers || {})
        }
      });
      if (timer) clearTimeout(timer);
      if (!res.ok) return { ok: false, status: res.status };
      const data = await res.json();
      return { ok: true, data };
    } catch (err) {
      if (timer) clearTimeout(timer);
      return { ok: false, offline: true, error: err?.message };
    }
  }

  async function checkHealth() {
    const res = await request('/api/health');
    return res.ok ? { connected: true, ...res.data } : { connected: false };
  }

  async function listProfiles() {
    const res = await request('/api/profiles');
    return res.ok ? res.data.profiles || [] : [];
  }

  async function fetchState(profileId) {
    const pid = profileId || getProfileId();
    const res = await request(`/api/state?profileId=${encodeURIComponent(pid)}`);
    return res.ok ? res.data : null;
  }

  async function syncFullState(state, profileId) {
    const pid = profileId || state?.profile?.id || getProfileId();
    const res = await request(`/api/state?profileId=${encodeURIComponent(pid)}`, {
      method: 'PUT',
      body: JSON.stringify({ ...state, profileId: pid })
    });
    return res.ok ? res.data : null;
  }

  async function registerUser(email, password, state) {
    const res = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, state })
    });
    if (res.ok) return { ok: true, ...res.data };
    // Try extracting error from non-2xx JSON
    return { ok: false, offline: res.offline, status: res.status };
  }

  async function loginUser(identifier, password) {
    const base = getBaseUrl();
    if (base === null) return { ok: false, offline: true };
    try {
      const res = await fetch(`${base}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password })
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'Login failed.' };
      return { ok: true, ...data };
    } catch (err) {
      return { ok: false, offline: true, error: err?.message };
    }
  }

  async function saveProfile(profile, isDemoMode, profileId) {
    const pid = profileId || profile?.id || getProfileId();
    const res = await request(`/api/profile?profileId=${encodeURIComponent(pid)}`, {
      method: 'POST',
      body: JSON.stringify({ profile, isDemoMode: Boolean(isDemoMode), profileId: pid })
    });
    return res.ok ? res.data : null;
  }

  async function upsertDailyLog(logEntry, profileId) {
    const pid = profileId || getProfileId();
    const res = await request(`/api/logs/${encodeURIComponent(logEntry.date)}?profileId=${encodeURIComponent(pid)}`, {
      method: 'PUT',
      body: JSON.stringify({ log: logEntry, profileId: pid })
    });
    return res.ok ? res.data : null;
  }

  async function deleteDailyLog(dateStr, profileId) {
    const pid = profileId || getProfileId();
    const res = await request(`/api/logs/${encodeURIComponent(dateStr)}?profileId=${encodeURIComponent(pid)}`, {
      method: 'DELETE'
    });
    return res.ok;
  }

  async function addObservation(entry, profileId) {
    const pid = profileId || getProfileId();
    const res = await request(`/api/observations?profileId=${encodeURIComponent(pid)}`, {
      method: 'POST',
      body: JSON.stringify({ entry, profileId: pid })
    });
    return res.ok ? res.data : null;
  }

  async function saveRoutine(routine, profileId) {
    const pid = profileId || getProfileId();
    const res = await request(`/api/routine?profileId=${encodeURIComponent(pid)}`, {
      method: 'PUT',
      body: JSON.stringify({ routine, profileId: pid })
    });
    return res.ok ? res.data : null;
  }

  async function saveChat(messages, profileId) {
    const pid = profileId || getProfileId();
    const res = await request(`/api/chat?profileId=${encodeURIComponent(pid)}`, {
      method: 'PUT',
      body: JSON.stringify({ messages, profileId: pid })
    });
    return res.ok ? res.data : null;
  }

  async function deleteState(profileId) {
    const pid = profileId || getProfileId();
    const res = await request(`/api/state?profileId=${encodeURIComponent(pid)}`, {
      method: 'DELETE'
    });
    return res.ok;
  }

  return {
    getSavedApiUrl,
    setSavedApiUrl,
    getProfileId,
    setProfileId,
    checkHealth,
    listProfiles,
    fetchState,
    syncFullState,
    registerUser,
    loginUser,
    saveProfile,
    upsertDailyLog,
    deleteDailyLog,
    addObservation,
    saveRoutine,
    saveChat,
    deleteState
  };
})();
