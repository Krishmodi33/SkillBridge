import { Public_Sans } from "next/font/google";
import ThemeRegistry from "@/theme/ThemeRegistry";
import AdminShell from "@/components/admin/AdminShell";
import { adminGet } from "@/lib/adminApi";

const publicSans = Public_Sans({
  subsets: ["latin"],
  variable: "--font-public-sans",
  display: "swap",
});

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

  return (
    <div className={publicSans.variable}>
      <ThemeRegistry>
        <AdminShell user={user}>{children}</AdminShell>
      </ThemeRegistry>
    </div>
  );
}
