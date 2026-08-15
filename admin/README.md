# SkillBridge Admin

The admin dashboard, split out into its own Next.js app/origin so it's no
longer served under `/admin` on the public site.

## Running

```bash
npm install
npm run dev     # http://localhost:3001
```

Needs the Django backend running (defaults to `http://127.0.0.1:8000`, see
`backend/`) and the public site running on `http://localhost:3000` (see
`../frontend/`) — this app has no sign-in page or marketing pages of its
own; an unauthenticated or non-admin visitor is redirected to the public
site (`src/proxy.js`).

## How auth works across the two apps

There's no shared server between this app and `../frontend`. What makes a
session started on one visible to the other is that both run on
`localhost` in dev — browser cookies are scoped by **hostname**, not by
port, so the `sb_access` / `sb_refresh` / `sb_role` httpOnly cookies the
public site's `/api/auth/login` sets are sent on requests to this app too,
and vice versa. `src/lib/config.js`'s `COOKIES` names must stay identical
to the public app's for that to keep working.

Logging out here (`src/app/api/auth/logout/route.js`) clears those same
cookies and sends the browser to the public site's `/sign-in`.

If this ever gets deployed to real (non-`localhost`) domains, cookie
sharing like this requires both apps to sit on the same parent domain
(e.g. `admin.skillbridge.com` + `skillbridge.com`) with the cookies'
`Domain` attribute set explicitly to the parent domain — it doesn't work
across unrelated domains.

## Env vars

- `API_URL` — Django backend base URL (default `http://127.0.0.1:8000`)
- `PUBLIC_SITE_URL` — the public site's origin, used for sign-in/logout
  redirects (default `http://localhost:3000`)

The public app has the mirror image of this: `ADMIN_SITE_URL` in its own
`src/lib/config.js`, used to send a newly-signed-in admin here.
