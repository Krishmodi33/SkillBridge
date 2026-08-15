"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { LogOut, Moon, Sun } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { PUBLIC_SITE_URL } from "@/lib/config";
import { cn } from "@/lib/utils";
import { navSections } from "./nav-config";

const SIDEBAR_WIDTH = "w-70"; // 280px

function isActive(pathname, href) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function initials(name) {
  if (!name) return "A";
  return name.slice(0, 2).toUpperCase();
}

// next-themes only knows the real theme after the client mounts (the server
// has no matchMedia/localStorage) -- useSyncExternalStore gives us that
// client/server split without the extra render an effect+setState would
// cause, since its snapshot itself differs between server and client.
const noopSubscribe = () => () => {};
function useMounted() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

function ThemeToggle() {
  const mounted = useMounted();
  const { resolvedTheme, setTheme } = useTheme();

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <div className="mb-1.5 flex items-center justify-between gap-2 rounded-lg bg-muted px-2.5 py-2">
      <div className="flex items-center gap-2 text-sm font-medium text-foreground/80">
        {isDark ? <Moon className="size-4" /> : <Sun className="size-4" />}
        {isDark ? "Dark mode" : "Light mode"}
      </div>
      <Switch
        checked={isDark}
        disabled={!mounted}
        onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
        aria-label="Toggle dark mode"
      />
    </div>
  );
}

function AccountFooter({ user }) {
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      // Same-origin route (see src/app/api/auth/logout/route.js) -- it clears
      // the sb_* cookies, which are host-scoped (not port-scoped), so this
      // also signs the visitor out of the public site.
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      // A full navigation, not router.push -- there's no /sign-in route in
      // this app, that page only exists on the public site.
      window.location.href = `${PUBLIC_SITE_URL}/sign-in`;
    }
  }

  return (
    <div className="shrink-0 px-3 py-3">
      <Separator className="mb-3 border-dashed" />

      <div className="mb-3 flex items-center gap-2.5 px-1">
        <Avatar>
          <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
            {initials(user?.username)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{user?.username || "Admin"}</p>
          <p className="truncate text-xs text-muted-foreground">{user?.email || ""}</p>
        </div>
      </div>

      <ThemeToggle />

      <Button
        variant="outline"
        onClick={handleLogout}
        disabled={loggingOut}
        className="w-full justify-center text-destructive hover:bg-destructive/10 hover:text-destructive"
      >
        <LogOut className="size-3.5" data-icon="inline-start" />
        {loggingOut ? "Logging out…" : "Logout"}
      </Button>
    </div>
  );
}

function SidebarContent({ pathname, onNavigate, user }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-2.5 px-4 py-5">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
          S
        </div>
        <div>
          <p className="text-sm leading-tight font-semibold text-foreground">SkillBridge</p>
          <Badge
            variant="secondary"
            className="mt-0.5 h-4.5 bg-primary/10 px-1.5 text-[10px] font-bold tracking-wide text-primary uppercase"
          >
            Admin
          </Badge>
        </div>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-2">
        {navSections.map((section) => (
          <div key={section.subheader} className="mb-1 pt-3 first:pt-0">
            <p className="px-2.5 pb-1.5 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
              {section.subheader}
            </p>
            {section.items.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "mb-0.5 flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                    active
                      ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground"
                      : "font-medium text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  {item.title}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <AccountFooter user={user} />
    </div>
  );
}

export default function AdminSidebar({ user, mobileOpen, onClose }) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile: overlay sheet */}
      <Sheet open={mobileOpen} onOpenChange={(open) => !open && onClose()}>
        <SheetContent side="left" className={cn(SIDEBAR_WIDTH, "gap-0 bg-sidebar p-0 text-sidebar-foreground")}>
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarContent pathname={pathname} onNavigate={onClose} user={user} />
        </SheetContent>
      </Sheet>

      {/* Desktop: permanent sidebar */}
      <aside
        className={cn(
          SIDEBAR_WIDTH,
          "hidden shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:flex md:h-screen md:flex-col"
        )}
      >
        <SidebarContent pathname={pathname} user={user} />
      </aside>
    </>
  );
}
