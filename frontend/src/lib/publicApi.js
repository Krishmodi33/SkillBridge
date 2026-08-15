import { getSession } from "./session";
import { djangoJson } from "./djangoApi";

/**
 * GET helper for public Server Components -- parallel to the admin app's
 * lib/adminApi.js's adminGet, but never requires a session (catalog/
 * instructor endpoints are AllowAny). Still attaches the visitor's bearer
 * token when they're signed in, since some responses change shape for an
 * authenticated caller (e.g.
 * CourseDetailSerializer.is_enrolled).
 */
export async function publicGet(path) {
  const session = await getSession();
  return djangoJson(path, { accessToken: session?.accessToken });
}

/**
 * The signed-in visitor, or null. Server Components pass this down as a
 * plain prop (to Navbar, to the course detail page's EnrollButton, ...)
 * instead of a client useAuth() hook -- every auth cookie here is httpOnly,
 * so the browser never reads them directly.
 */
export async function getSessionUser() {
  const session = await getSession();
  if (!session?.accessToken) return null;
  try {
    return await djangoJson("/api/accounts/me/", { accessToken: session.accessToken });
  } catch {
    return null;
  }
}
