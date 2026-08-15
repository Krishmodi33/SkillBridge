import { API_URL } from "./config";

/**
 * Low-level authenticated fetch against the Django API. Server-side only.
 */
export async function djangoFetch(path, { accessToken, ...init } = {}) {
  // DRF pagination returns absolute "next"/"previous" URLs -- pass those
  // straight through instead of double-prefixing them with API_URL.
  const url = path.startsWith("http") ? path : `${API_URL}${path}`;
  return fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(init.headers || {}),
    },
    // Admin data (enrollments, payments, ...) must always be fresh.
    cache: "no-store",
  });
}

export async function djangoJson(path, opts) {
  const res = await djangoFetch(path, opts);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const err = new Error(
      `Django request failed (${res.status}) for ${path}: ${text.slice(0, 300)}`
    );
    // Additive -- existing callers only ever read .message. Lets callers
    // that care (e.g. a detail page) branch a 404 into notFound() instead
    // of a generic error state.
    err.status = res.status;
    throw err;
  }
  return res.json();
}
