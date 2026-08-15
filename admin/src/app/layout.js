import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import AdminShell from "@/components/admin/AdminShell";
import { adminGet } from "@/lib/adminApi";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "SkillBridge Admin",
  description: "SkillBridge admin dashboard.",
};

export default async function RootLayout({ children }) {
  // src/proxy.js already guarantees an authenticated admin got this far;
  // this call is just to get a display name/email for the sidebar footer.
  let user = null;
  try {
    user = await adminGet("/api/accounts/me/");
  } catch {
    user = null;
  }

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <TooltipProvider delayDuration={200}>
            <AdminShell user={user}>{children}</AdminShell>
            <Toaster position="bottom-right" />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
