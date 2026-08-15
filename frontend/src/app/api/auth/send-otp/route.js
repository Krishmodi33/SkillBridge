import { NextResponse } from "next/server";
import { API_URL } from "@/lib/config";
import { flattenDrfError } from "@/lib/drfErrors";

/** Thin proxy to Django's send-otp endpoint -- no cookies to set, this just
 * needs to happen same-origin so the browser can call it from a form. */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = body?.email;
  if (!email) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }

  let res;
  try {
    res = await fetch(`${API_URL}/api/accounts/send-otp/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
  } catch {
    return NextResponse.json(
      { error: "Could not reach the SkillBridge API. Is the backend running?" },
      { status: 502 }
    );
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    return NextResponse.json(
      { error: data?.error || flattenDrfError(data, "Could not send a verification code.") },
      { status: res.status }
    );
  }

  return NextResponse.json(data);
}
