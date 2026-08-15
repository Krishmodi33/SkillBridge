import { getSession } from "./session";
import { djangoJson } from "./djangoApi";

/**
 * GET helper for admin Server Components/pages. Attaches the signed-in
 * admin's bearer token, so DRF's IsAdminRole-style permission checks (which
 * today boil down to `is_superuser`, see backend/common/permissions.py) see
 * a real superuser and return unfiltered data.
 *
 * Safe to call from anywhere in this app because src/proxy.js already
 * guarantees only an authenticated admin reaches any page route here.
 */
export async function adminGet(path) {
  const session = await getSession();
  if (!session?.accessToken) {
    throw new Error("No admin session available.");
  }
  return djangoJson(path, { accessToken: session.accessToken });
}

/**
 * Exact row count for a list endpoint. DRF's PageNumberPagination `count`
 * is accurate regardless of page_size, so page_size=1 gets a real total
 * without pulling any rows.
 */
export async function adminCount(path) {
  const sep = path.includes("?") ? "&" : "?";
  const data = await adminGet(`${path}${sep}page_size=1`);
  return data.count ?? 0;
}

/**
 * Every row of a list endpoint, across as many pages as it takes (capped at
 * `limit` pages of 60 rows each). Used to fill admin form dropdowns (course
 * -> category/instructor, lesson -> section, ...) where a single
 * page_size=60 page could quietly cut off the option list.
 */
export async function adminGetAll(path, { limit = 10 } = {}) {
  const session = await getSession();
  if (!session?.accessToken) {
    throw new Error("No admin session available.");
  }

  const sep = path.includes("?") ? "&" : "?";
  let url = `${path}${sep}page_size=60`;
  let rows = [];
  let pages = 0;

  while (url && pages < limit) {
    const data = await djangoJson(url, { accessToken: session.accessToken });
    rows = rows.concat(data.results ?? []);
    url = data.next ?? null;
    pages += 1;
  }

  return rows;
}

/**
 * Sums a numeric field across every page of a list endpoint.
 *
 * There is no aggregate/analytics endpoint on the backend yet, so this is a
 * client-side sum over paginated results (capped at `limit` pages of 60 rows
 * each). That's fine at the payment volumes a project like this sees in
 * development; a real revenue report should replace it with a DB-side
 * aggregate if that stops being true.
 */
export async function adminSum(path, { field, limit = 20 } = {}) {
  const session = await getSession();
  if (!session?.accessToken) {
    throw new Error("No admin session available.");
  }

  const sep = path.includes("?") ? "&" : "?";
  let url = `${path}${sep}page_size=60`;
  let total = 0;
  let count = 0;
  let pages = 0;

  while (url && pages < limit) {
    const data = await djangoJson(url, { accessToken: session.accessToken });
    count = data.count ?? count;
    for (const row of data.results ?? []) total += Number(row[field] ?? 0);
    url = data.next ?? null;
    pages += 1;
  }

  return { total, count };
}
