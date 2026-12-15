const AUTH_STORAGE_KEY = 'khansa_auth_session';
const DEMO_STORAGE_KEY = 'khansa_demo_session';

/**
 * Computes a short deterministic fingerprint for the configured env password
 * so changing VITE_APP_PASSWORD invalidates older persisted device sessions.
 */
function computePasswordTag(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `v1_${(hash >>> 0).toString(36)}_${str.length}`;
}

export function getConfiguredPassword() {
  try {
    const raw =
      typeof import.meta !== 'undefined' && import.meta.env
        ? import.meta.env.VITE_APP_PASSWORD
        : '';
    return raw ? String(raw).trim() : '';
  } catch {
    return '';
  }
}

export function isPasswordConfigured() {
  return getConfiguredPassword().length > 0;
}

export function isAuthenticated() {
  const configured = getConfiguredPassword();
  if (!configured) return false;

  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return (
      parsed &&
      parsed.mode === 'authenticated' &&
      parsed.tag === computePasswordTag(configured)
    );
  } catch {
    return false;
  }
}

export function isDemoMode() {
  try {
    if (typeof window !== 'undefined') {
      const path = window.location?.pathname || '';
      const search = window.location?.search || '';
      if (path === '/demo' || path.startsWith('/demo/') || search.includes('demo=1')) {
        return true;
      }
    }
    return sessionStorage.getItem(DEMO_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function hasAppAccess() {
  return isAuthenticated() || isDemoMode();
}

export function verifyAndPersistLogin(enteredPassword) {
  const configured = getConfiguredPassword();
  if (!configured) {
    console.warn('App login password is not configured. Set VITE_APP_PASSWORD in .env.local or hosting environment variables.');
    return {
      ok: false,
      error: 'Login is currently unavailable. Please contact the administrator.',
    };
  }

  if (String(enteredPassword || '') !== configured) {
    return {
      ok: false,
      error: 'Incorrect password. Please try again.',
    };
  }

  try {
    sessionStorage.removeItem(DEMO_STORAGE_KEY);
    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        mode: 'authenticated',
        tag: computePasswordTag(configured),
        loggedInAt: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage quota/privacy errors
  }

  notifyAuthChange();
  return { ok: true };
}

export function enterDemoMode() {
  try {
    sessionStorage.setItem(DEMO_STORAGE_KEY, 'true');
  } catch {
    // Ignore storage error
  }
  notifyAuthChange();
}

export function logoutSession() {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(DEMO_STORAGE_KEY);
  } catch {
    // Ignore storage error
  }
  notifyAuthChange();
}

const listeners = new Set();

export function subscribeAuthChange(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function notifyAuthChange() {
  listeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // ignore listener error
    }
  });
}
