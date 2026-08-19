import { COOKIES } from "./config";

const baseCookie = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

/**
 * Sets this app's three session cookies (sb_admin_*) on a NextResponse.
 * Used only by app/api/auth/login/route.js -- unlike the public app, there
 * is no register flow here, admins are provisioned in Django directly.
 */
export function setAuthCookies(response, { access, refresh }) {
  // Access token life matches SIMPLE_JWT.ACCESS_TOKEN_LIFETIME (8 hours);
  // src/proxy.js refreshes it before it expires on every request.
  response.cookies.set(COOKIES.access, access, { ...baseCookie, maxAge: 60 * 60 * 8 });
  response.cookies.set(COOKIES.refresh, refresh, { ...baseCookie, maxAge: 60 * 60 * 24 * 7 });
  response.cookies.set(COOKIES.role, "admin", { ...baseCookie, maxAge: 60 * 60 * 24 * 7 });
  return response;
}
