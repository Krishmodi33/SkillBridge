// Django backend
export const API_URL =
  process.env.API_URL || "http://127.0.0.1:8000";

// Public SkillBridge application.
// Used only for redirects when an unauthenticated or
// non-admin visitor needs to return to the public site.
export const PUBLIC_SITE_URL =
  process.env.PUBLIC_SITE_URL || "http://localhost:3000";

// Admin SkillBridge application.
export const ADMIN_SITE_URL =
  process.env.ADMIN_SITE_URL || "http://localhost:3001";

// This app's session cookies.
//
// IMPORTANT:
// localhost:3000 (this app) and localhost:3001 (admin) share cookies
// because cookies are scoped by hostname, not port.
//
// Therefore this app MUST use different cookie names from the admin app,
// or a plain signed-in visitor's session would collide with an admin's
// (and vice versa).
//
// Public app (this one):    Admin app:
//   sb_access                  sb_admin_access
//   sb_refresh                  sb_admin_refresh
//   sb_role                     sb_admin_role
export const COOKIES = {
  access: "sb_access",
  refresh: "sb_refresh",
  role: "sb_role",
};

// The admin app's own cookie names (see admin/src/lib/config.js), exported
// here too so this app's login/register routes can bootstrap an admin
// session in the same response -- see lib/authCookies.js. This works
// *because* cookies aren't scoped by port: a Set-Cookie from this app
// (localhost:3000) is already present by the time the browser is sent to
// the admin app (localhost:3001), so a superuser lands there signed in
// without a second login.
export const ADMIN_COOKIES = {
  access: "sb_admin_access",
  refresh: "sb_admin_refresh",
  role: "sb_admin_role",
};