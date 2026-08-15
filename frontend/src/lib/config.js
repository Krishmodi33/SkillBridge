// Base URL of the Django backend. Server-only -- never bundled for the
// browser, since every call to it carries the admin's bearer token.
export const API_URL = process.env.API_URL || "http://127.0.0.1:8000";

// The admin app -- a separate Next.js project/origin (see /admin at the repo
// root), not a route in this one. An admin who signs in here gets sent
// there; see sign-in/page.jsx.
export const ADMIN_SITE_URL = process.env.ADMIN_SITE_URL || "http://localhost:3001";

// Cookie names shared with the admin app's proxy/logout route. Cookies are
// scoped by hostname, not by port, so as long as both apps run on
// "localhost" (as they do in dev) a session started here is visible there
// too, and vice versa. All three are httpOnly: the browser never reads
// them, only each app's Next.js server does.
export const COOKIES = {
  access: "sb_access",
  refresh: "sb_refresh",
  // "admin" | "user" -- derived from is_superuser at login time. See the
  // note in backend/accounts/views.py: there is no `role` field on the User
  // model yet, so this is the same is_superuser check every DRF permission
  // class in this project already uses.
  role: "sb_role",
};
