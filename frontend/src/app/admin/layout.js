import AdminShell from "@/components/admin/AdminShell";
import { adminGet } from "@/lib/adminApi";

export const metadata = {
  title: "SkillBridge Admin",
};

export default async function AdminLayout({ children }) {
  // src/proxy.js already guarantees an authenticated admin got this far;
  // this call is just to get a display name/email for the header.
  let user = null;
  try {
    user = await adminGet("/api/accounts/me/");
  } catch {
    user = null;
  }

  return <AdminShell user={user}>{children}</AdminShell>;
}
