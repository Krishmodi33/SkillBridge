import AdminShell from "@/components/admin/AdminShell";
import { adminGet } from "@/lib/adminApi";

/**
 * Wraps every real admin page (everything except /sign-in) in the sidebar
 * shell. src/proxy.js already guarantees an authenticated admin got this
 * far, so this call is just to get a display name/email for the sidebar
 * footer -- see the root layout for the html/body/providers shared with
 * /sign-in.
 */
export default async function ProtectedLayout({ children }) {
  let user = null;
  try {
    user = await adminGet("/api/accounts/me/");
  } catch {
    user = null;
  }

  return <AdminShell user={user}>{children}</AdminShell>;
}
