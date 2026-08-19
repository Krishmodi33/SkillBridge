  // Base URL of the Django backend. Server-only -- never bundled for the
  // browser, since every call to it carries the admin's bearer token.
  export const API_URL = process.env.API_URL || "http://127.0.0.1:8000";

  // The public SkillBridge site (a separate Next.js app/origin). This admin
  // app has no sign-in page or marketing pages of its own -- an unauthenticated
  // or non-admin visitor gets bounced there. See src/proxy.js.
  export const PUBLIC_SITE_URL = process.env.PUBLIC_SITE_URL || "http://localhost:3000";

  // Admin-specific cookies.
  //
  // IMPORTANT:
  // localhost:3000 (public) and localhost:3001 (this app) share cookies
  // because cookies are scoped by hostname, not port. So this app MUST use
  // different cookie names from the public app, or a plain signed-in visitor
  // would collide with an admin's session (and vice versa). All three are
  // httpOnly: the browser never reads them, only each app's Next.js server
  // does.
  //
  // Public app:            Admin app (this one):
  //   sb_access               sb_admin_access
  //   sb_refresh               sb_admin_refresh
  //   sb_role                  sb_admin_role
  export const COOKIES = {
    access: "sb_admin_access",
    refresh: "sb_admin_refresh",
    // "admin" | "user" -- derived from is_superuser at login time. See the
    // note in backend/accounts/views.py: there is no `role` field on the User
    // model yet, so this is the same is_superuser check every DRF permission
    // class in this project already uses.
    role: "sb_admin_role",
  };
