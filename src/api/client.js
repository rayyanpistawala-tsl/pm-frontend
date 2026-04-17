import { BASE_URL } from "./config";

let authToken = "";

export function setAuthToken(token) { authToken = token; }
export function getAuthToken() { return authToken; }

function authHeaders(extra = {}) {
  const h = { "Content-Type": "application/json", ...extra };
  if (authToken) h.Authorization = `Bearer ${authToken}`;
  return h;
}

export async function apiFetch(url, options = {}) {
  const res = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers: authHeaders(options.headers),
  });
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
  } catch (err) {
    if (err?.name === "AbortError")
      throw new Error(`Request timed out after ${Math.round(timeoutMs / 1000)}s`);
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/** Raw fetch with auth — for long-running endpoints like /ai-analysis */
export async function authFetch(url, options = {}) {
  return fetch(`${BASE_URL}${url}`, {
    ...options,
    headers: authHeaders(options.headers),
  });
}
