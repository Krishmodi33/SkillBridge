"use client";

// Client-side counterpart to lib/adminApi.js. Server Components read data
// directly from Django with the admin's bearer token; Client Components
// (forms, delete buttons) can't hold that token, so mutations go through
// the same-origin proxy at src/app/api/admin-data/[...path]/route.js
// instead, which attaches it server-side.

function toProxyPath(djangoPath) {
  // "/api/catalog/categories/web-dev/" -> "catalog/categories/web-dev"
  return djangoPath.replace(/^\/?api\//, "").replace(/\/+$/, "");
}

function extractError(data) {
  if (!data) return null;
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  const firstKey = Object.keys(data)[0];
  if (!firstKey) return null;
  const value = data[firstKey];
  const message = Array.isArray(value) ? value[0] : value;
  return firstKey === "non_field_errors" ? message : `${firstKey}: ${message}`;
}

async function request(djangoPath, { method, body, isMultipart } = {}) {
  const init = { method };
  if (body !== undefined) {
    if (isMultipart) {
      init.body = body;
    } else {
      init.headers = { "Content-Type": "application/json" };
      init.body = JSON.stringify(body);
    }
  }

  const res = await fetch(`/api/admin-data/${toProxyPath(djangoPath)}`, init);

  const text = await res.text().catch(() => "");
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    throw new Error(extractError(data) || `Request failed (${res.status}).`);
  }
  return data;
}

export function getResource(detailUrl) {
  return request(detailUrl, { method: "GET" });
}

export function createResource(apiBase, payload, isMultipart = false) {
  return request(apiBase, { method: "POST", body: payload, isMultipart });
}

export function updateResource(detailUrl, payload, isMultipart = false) {
  return request(detailUrl, { method: "PATCH", body: payload, isMultipart });
}

export function deleteResource(detailUrl) {
  return request(detailUrl, { method: "DELETE" });
}
