// Base URL of the Django backend. Server-only -- never bundled for the
// browser, since every call to it carries the admin's bearer token.
export const API_URL = process.env.API_URL || "http://127.0.0.1:8000";

// The public SkillBridge site (a separate Next.js app/origin). This admin
// app has no sign-in page or marketing pages of its own -- an unauthenticated
// or non-admin visitor gets bounced there. See src/proxy.js.
export const PUBLIC_SITE_URL = process.env.PUBLIC_SITE_URL || "http://localhost:3000";

// Cookie names shared with the public app's login/logout routes. Cookies are
// scoped by hostname, not by port, so as long as both apps run on
// "localhost" (as they do in dev) a session started on the public site is
// visible here too, and vice versa. All three are httpOnly: the browser
// never reads them, only each app's Next.js server does.
export const COOKIES = {
  access: "sb_access",
  refresh: "sb_refresh",
  // "admin" | "user" -- derived from is_superuser at login time. See the
  // note in backend/accounts/views.py: there is no `role` field on the User
  // model yet, so this is the same is_superuser check every DRF permission
  // class in this project already uses.
  role: "sb_role",
};
