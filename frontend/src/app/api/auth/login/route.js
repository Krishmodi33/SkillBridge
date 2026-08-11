import { NextResponse } from "next/server";
import { API_URL, COOKIES } from "@/lib/config";

const baseCookie = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { username, password } = body ?? {};
  if (!username || !password) {
    return NextResponse.json(
      { error: "Username and password are required." },
      { status: 400 }
    );
  }

  let loginRes;
  try {
    loginRes = await fetch(`${API_URL}/api/accounts/login/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
  } catch {
    return NextResponse.json(
      { error: "Could not reach the SkillBridge API. Is the backend running?" },
      { status: 502 }
    );
  }

  const data = await loginRes.json().catch(() => ({}));

  if (!loginRes.ok) {
    const message =
      data?.non_field_errors?.[0] ||
      data?.detail ||
      Object.values(data || {})[0]?.[0] ||
      "Invalid username or password.";
    return NextResponse.json({ error: message }, { status: loginRes.status });
  }

  const { access, refresh, user } = data;
  const isAdmin = Boolean(user?.is_superuser);

  const response = NextResponse.json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      isAdmin,
    },
  });

  // Access token life matches SIMPLE_JWT.ACCESS_TOKEN_LIFETIME (8 hours);
  // src/proxy.js refreshes it before it expires on every /admin request.
  response.cookies.set(COOKIES.access, access, { ...baseCookie, maxAge: 60 * 60 * 8 });
  response.cookies.set(COOKIES.refresh, refresh, {
    ...baseCookie,
    maxAge: 60 * 60 * 24 * 7,
  });
  response.cookies.set(COOKIES.role, isAdmin ? "admin" : "user", {
    ...baseCookie,
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
