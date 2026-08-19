import { NextResponse } from "next/server";
import { API_URL } from "@/lib/config";
import { setAuthCookies } from "@/lib/authCookies";
import { flattenDrfError } from "@/lib/drfErrors";

/**
 * This app's own login route -- unlike the public app, a visitor here has
 * nowhere else to go, so this can't just be a same-origin proxy in front of
 * Django's login: it also has to reject a real, correctly-authenticated
 * *non-admin* user rather than handing them an admin cookie. See
 * components/admin/SignInForm.jsx.
 */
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
    const message = flattenDrfError(data, "Invalid username or password.");
    return NextResponse.json({ error: message }, { status: loginRes.status });
  }

  const { access, refresh, user } = data;

  // Correct credentials, but not an admin -- see the note in
  // backend/accounts/views.py: there is no `role` field on the User model
  // yet, so this is the same is_superuser check every DRF permission class
  // in this project already uses. No cookie gets set for a rejected login.
  if (!user?.is_superuser) {
    return NextResponse.json(
      { error: "This account doesn't have admin access." },
      { status: 403 }
    );
  }

  const response = NextResponse.json({
    user: { id: user.id, username: user.username, email: user.email },
  });

  return setAuthCookies(response, { access, refresh });
}
