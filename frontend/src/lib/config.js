// Base URL of the Django backend. Server-only -- never bundled for the
// browser, since every call to it carries the admin's bearer token.
export const API_URL = process.env.API_URL || "http://127.0.0.1:8000";

// Cookie names shared between the login/logout route handlers and the proxy
// (src/proxy.js) that gates /admin. All three are httpOnly: the browser
// never reads them, only the Next.js server does.
export const COOKIES = {
  access: "sb_access",
  refresh: "sb_refresh",
  // "admin" | "user" -- derived from is_superuser at login time. See the
  // note in backend/accounts/views.py: there is no `role` field on the User
  // model yet, so this is the same is_superuser check every DRF permission
  // class in this project already uses.
  role: "sb_role",
};
