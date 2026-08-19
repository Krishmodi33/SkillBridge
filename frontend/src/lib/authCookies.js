import { ADMIN_COOKIES, COOKIES } from "./config";

const baseCookie = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

/**
 * Sets the three session cookies on a NextResponse. Shared by
 * app/api/auth/login and app/api/auth/register (register has to log the new
 * user in itself -- see that route's comment) so the cookie options/maxAges
 * only live in one place.
 */
export function setAuthCookies(response, { access, refresh, isAdmin }) {
  // Access token life matches SIMPLE_JWT.ACCESS_TOKEN_LIFETIME (8 hours);
  // src/proxy.js refreshes it before it expires on every /admin request.
  response.cookies.set(COOKIES.access, access, { ...baseCookie, maxAge: 60 * 60 * 8 });
  response.cookies.set(COOKIES.refresh, refresh, { ...baseCookie, maxAge: 60 * 60 * 24 * 7 });
  response.cookies.set(COOKIES.role, isAdmin ? "admin" : "user", {
    ...baseCookie,
    maxAge: 60 * 60 * 24 * 7,
  });

  // Bootstrap the admin app's session too -- see ADMIN_COOKIES in
  // lib/config.js for why this works across the two apps' different ports.
  // Without this, a superuser would sign in here, get redirected to
  // localhost:3001 by components/public/sign-in-form.jsx, and immediately
  // get bounced right back by the admin app's proxy.js for having no
  // sb_admin_* cookies.
  if (isAdmin) {
    response.cookies.set(ADMIN_COOKIES.access, access, { ...baseCookie, maxAge: 60 * 60 * 8 });
    response.cookies.set(ADMIN_COOKIES.refresh, refresh, {
      ...baseCookie,
      maxAge: 60 * 60 * 24 * 7,
    });
    response.cookies.set(ADMIN_COOKIES.role, "admin", { ...baseCookie, maxAge: 60 * 60 * 24 * 7 });
  }

  return response;
}
