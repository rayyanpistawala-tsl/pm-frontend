const BASE_URL = "http://localhost:3000";

let authToken = "";

export function setAuthToken(token) {
  authToken = token;
}

export function getAuthToken() {
  return authToken;
}

export async function apiFetch(url, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  const res = await fetch(`${BASE_URL}${url}`, { ...options, headers });
  let payload = {};
  try { payload = await res.json(); } catch (_) {}
  if (!res.ok) throw new Error(payload.error || `Request failed (${res.status})`);
  return payload;
}

export async function apiFetchWithTimeout(url, timeoutMs, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await apiFetch(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error(`Request timed out after ${Math.round(timeoutMs / 1000)}s`);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/** Raw fetch with auth — used for streaming/long-poll endpoints like /ai-analysis */
export async function authFetch(url, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  return fetch(`${BASE_URL}${url}`, { ...options, headers });
}
