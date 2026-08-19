import { NextResponse } from "next/server";
import { API_URL, COOKIES, PUBLIC_SITE_URL } from "@/lib/config";

// NOTE: as of Next.js 16, `middleware.js` was renamed to `proxy.js`
// (same mechanism, defaults to the Node.js runtime). See
// node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md.
//
// This whole app is the admin area -- unlike the public site's proxy.js
// (which only gates /admin/:path*), every page route here requires an
// authenticated admin. An unauthenticated visitor is sent to this app's own
// /sign-in (see app/sign-in/page.js); a visitor who *is* signed in but not
// an admin has nothing to do here and is bounced to the public site instead.

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

function decodeJwtExpiryMs(token) {
  try {
    const payload = token.split(".")[1];
    const json = Buffer.from(
      payload.replace(/-/g, "+").replace(/_/g, "/"),
      "base64"
    ).toString("utf8");
    const { exp } = JSON.parse(json);
    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
}

function isExpiredOrMissing(token) {
  if (!token) return true;
  const expiresAt = decodeJwtExpiryMs(token);
  // No readable exp -> treat as expired rather than trusting a bad token.
  if (!expiresAt) return true;
  // Refresh a little early so a request doesn't land right at the edge.
  return Date.now() > expiresAt - 15_000;
}

async function refreshAccessToken(refreshToken) {
  try {
    const res = await fetch(`${API_URL}/api/accounts/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh: refreshToken }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.access ?? null;
  } catch {
    return null;
  }
}

export async function proxy(request) {
  const access = request.cookies.get(COOKIES.access)?.value ?? null;
  const refresh = request.cookies.get(COOKIES.refresh)?.value ?? null;
  const role = request.cookies.get(COOKIES.role)?.value ?? null;

  let refreshedAccess = null;
  if (isExpiredOrMissing(access) && refresh) {
    refreshedAccess = await refreshAccessToken(refresh);
  }

  const effectiveAccess =
    refreshedAccess ?? (isExpiredOrMissing(access) ? null : access);

  if (!effectiveAccess) {
    // This app's own sign-in page (see app/sign-in/page.js), not the public
    // site's -- an admin session lives in the sb_admin_* cookies this app
    // sets itself via app/api/auth/login/route.js, so there's no reason to
    // send the visitor away to localhost:3000 just to come back.
    const loginUrl = new URL("/sign-in", request.url);
    loginUrl.searchParams.set("next", request.url);
    const res = NextResponse.redirect(loginUrl);
    res.cookies.delete(COOKIES.access);
    res.cookies.delete(COOKIES.refresh);
    res.cookies.delete(COOKIES.role);
    return res;
  }

  if (role !== "admin") {
    // Signed in, just not an admin -- send them to the public site rather
    // than bouncing them around a login loop (every route here requires
    // admin, so there's nowhere non-admin to land inside this app).
    return NextResponse.redirect(new URL("/", PUBLIC_SITE_URL));
  }

  // Forward the refreshed token on the *request* too, not just the
  // response's Set-Cookie -- otherwise the Server Component rendering this
  // request would still read the old (expired) token via cookies().
  if (refreshedAccess) {
    request.cookies.set(COOKIES.access, refreshedAccess);
  }

  const response = NextResponse.next({ request });
  if (refreshedAccess) {
    response.cookies.set(COOKIES.access, refreshedAccess, {
      ...cookieOptions,
      maxAge: 60 * 60 * 8,
    });
  }
  return response;
}

export const config = {
  // Everything except this app's own API routes (they do their own session
  // check and must return JSON/redirect-free responses, not a 3xx), the
  // sign-in page itself (must be reachable *without* a session -- it's what
  // this proxy redirects to), and Next's internals.
  matcher: ["/((?!api|sign-in|_next|favicon.ico).*)"],
};
