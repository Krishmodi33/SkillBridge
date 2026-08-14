import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { API_URL } from "@/lib/config";

/**
 * Generic same-origin proxy for public-site Client Components, parallel to
 * src/app/api/admin-data/[...path]/route.js. The difference: no admin gate --
 * this forwards the visitor's bearer token when they're signed in (so a
 * mutation like enrolling works) and forwards anonymously otherwise (most of
 * what this hits, catalog/instructor search, is AllowAny on the backend).
 * Keeps every browser->Django call server-proxied and same-origin instead of
 * needing CORS.
 */
async function forward(request, { params }) {
  const { path } = await params;
  if (!path?.length) {
    return NextResponse.json({ detail: "Missing resource path." }, { status: 400 });
  }

  const session = await getSession();
  const url = `${API_URL}/api/${path.join("/")}/${request.nextUrl.search}`;
  const headers = session?.accessToken ? { Authorization: `Bearer ${session.accessToken}` } : {};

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
export const DELETE = forward;
