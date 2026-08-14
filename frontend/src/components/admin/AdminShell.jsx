"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import AdminSidebar from "./AdminSidebar";

export default function AdminShell({ user, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <AdminSidebar user={user} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      {/* No top navbar -- this is the only way to reach the sheet above the
          md breakpoint, so it floats above the content instead. */}
      <Button
        variant="outline"
        size="icon"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation"
        className="fixed top-3 left-3 z-40 bg-card shadow-sm md:hidden"
      >
        <Menu className="size-4" />
      </Button>

      <main className="min-w-0 flex-1 px-4 pt-16 pb-8 sm:px-6 md:px-8 md:pt-8">{children}</main>
    </div>
  );
}
