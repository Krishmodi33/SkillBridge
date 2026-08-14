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
