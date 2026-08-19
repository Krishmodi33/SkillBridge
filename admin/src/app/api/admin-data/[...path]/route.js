import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { API_URL } from "@/lib/config";

/**
 * Generic authenticated proxy for admin CRUD mutations.
 *
 * The admin area's Server Components already talk to Django directly (see
 * lib/adminApi.js) for reads, but Client Components (forms, delete buttons)
 * can't attach the httpOnly bearer token themselves. They call this same-
 * origin route instead -- the browser sends the sb_admin_access/sb_admin_role
 * cookies
 * automatically, this handler checks them and re-signs the request with the
 * Authorization header Django expects, forwarding to
 * `${API_URL}/api/<...path>/`.
 *
 * Not covered by src/proxy.js's matcher (it excludes /api so route handlers
 * can return JSON/204 instead of a redirect), so the admin check happens
 * directly below instead of relying on it.
 */
async function forward(request, { params }) {
  const session = await getSession();
  if (!session?.accessToken || !session.isAdmin) {
    return NextResponse.json({ detail: "Admin session required." }, { status: 403 });
  }

  const { path } = await params;
  if (!path?.length) {
    return NextResponse.json({ detail: "Missing resource path." }, { status: 400 });
  }

  const url = `${API_URL}/api/${path.join("/")}/${request.nextUrl.search}`;
  const headers = { Authorization: `Bearer ${session.accessToken}` };

  let body;
  const method = request.method;
  if (!["GET", "HEAD", "DELETE"].includes(method)) {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      // Re-wrap rather than pass request.body straight through: Node's
      // fetch needs a real FormData/Blob body, not the incoming stream, to
      // set its own correctly-boundaried Content-Type header.
      body = await request.formData();
    } else {
      const text = await request.text();
      if (text) {
        body = text;
        headers["Content-Type"] = "application/json";
      }
    }
  }

  let res;
  try {
    res = await fetch(url, { method, headers, body, cache: "no-store" });
  } catch {
    return NextResponse.json(
      { detail: "Could not reach the SkillBridge API." },
      { status: 502 }
    );
  }

  if (res.status === 204) {
    return new NextResponse(null, { status: 204 });
  }

  const text = await res.text();
  return new NextResponse(text, {
    status: res.status,
    headers: { "content-type": res.headers.get("content-type") || "application/json" },
  });
}

export const GET = forward;
export const POST = forward;
export const PATCH = forward;
export const PUT = forward;
export const DELETE = forward;
