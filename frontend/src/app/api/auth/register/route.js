import { NextResponse } from "next/server";
import { API_URL } from "@/lib/config";
import { setAuthCookies } from "@/lib/authCookies";
import { flattenDrfError } from "@/lib/drfErrors";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { username, email, password, password2, first_name, last_name, otp } = body ?? {};
  if (!username || !email || !password || !password2 || !otp) {
    return NextResponse.json(
      { error: "Username, email, password and verification code are required." },
      { status: 400 }
    );
  }

  let registerRes;
  try {
    registerRes = await fetch(`${API_URL}/api/accounts/register/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password, password2, first_name, last_name, otp }),
    });
  } catch {
    return NextResponse.json(
      { error: "Could not reach the SkillBridge API. Is the backend running?" },
      { status: 502 }
    );
  }

  const registerData = await registerRes.json().catch(() => ({}));

  if (!registerRes.ok) {
    return NextResponse.json(
      { error: flattenDrfError(registerData, "Could not create your account.") },
      { status: registerRes.status }
    );
  }

  // RegisterView only returns {message, user: {id, username, email}} -- no
  // tokens (see accounts/serializer.py's RegisterSerializer and
  // accounts/views.py's RegisterView). Log the new account in immediately
  // with the same credentials so signing up feels like one step.
  let loginRes;
  try {
    loginRes = await fetch(`${API_URL}/api/accounts/login/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
  } catch {
    return NextResponse.json(
      { error: "Account created, but couldn't sign you in automatically. Please sign in." },
      { status: 502 }
    );
  }

  const loginData = await loginRes.json().catch(() => ({}));

  if (!loginRes.ok) {
    return NextResponse.json(
      { error: "Account created, but couldn't sign you in automatically. Please sign in." },
      { status: loginRes.status }
    );
  }

  const { access, refresh, user } = loginData;
  const isAdmin = Boolean(user?.is_superuser);

  const response = NextResponse.json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      isAdmin,
    },
  });

  return setAuthCookies(response, { access, refresh, isAdmin });
}
