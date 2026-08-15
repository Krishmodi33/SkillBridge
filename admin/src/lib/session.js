import { cookies } from "next/headers";
import { COOKIES } from "./config";

/**
 * Reads the current session from the incoming request's cookies.
 * Server Components / Route Handlers only -- cookies() is a request-time API.
 */
export async function getSession() {
  const store = await cookies();
  const accessToken = store.get(COOKIES.access)?.value ?? null;
  const role = store.get(COOKIES.role)?.value ?? null;

  if (!accessToken) return null;

  return {
    accessToken,
    role,
    isAdmin: role === "admin",
  };
}
