import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { API_URL, COOKIES } from "@/lib/config";

export async function POST() {
  const store = await cookies();
  const refresh = store.get(COOKIES.refresh)?.value;

  if (refresh) {
    try {
      await fetch(`${API_URL}/api/accounts/logout/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
      });
    } catch {
      // Best-effort: the backend session/refresh-token blacklist entry may
      // not get written if this fails, but the local cookies are cleared
      // below regardless, which is what actually ends the session here.
    }
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.delete(COOKIES.access);
  response.cookies.delete(COOKIES.refresh);
  response.cookies.delete(COOKIES.role);
  return response;
}
