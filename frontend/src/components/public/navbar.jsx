"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, Search, ShoppingCart, User as UserIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "./cart-provider";
import SearchDialog from "./search-dialog";
import ThemeToggle from "./theme-toggle";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/categories", label: "Categories" },
  { href: "/instructors", label: "Instructors" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function initials(name) {
  if (!name) return "U";
  return name.slice(0, 2).toUpperCase();
}

async function logout(router) {
  await fetch("/api/auth/logout", { method: "POST" });
  router.push("/");
  router.refresh();
}

function CartButton({ className }) {
  const { count } = useCart();
  return (
    <Button variant="ghost" size="icon" nativeButton={false} render={<Link href="/cart" />} className={className} aria-label="Cart">
      <span className="relative">
        <ShoppingCart className="size-4" />
        {count > 0 && (
          <span className="tabular animate-in zoom-in-50 absolute -top-2 -right-2 flex size-4 items-center justify-center rounded-full bg-foreground text-[10px] leading-none text-background duration-300">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </span>
    </Button>
  );
}

function AccountMenu({ user }) {
  const router = useRouter();
  const handleLogout = () => logout(router);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<button type="button" className="flex items-center gap-2 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50" />}
      >
        <Avatar size="sm">
          <AvatarImage src={user.avatar || undefined} />
          <AvatarFallback className="text-xs">{initials(user.username)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            <p className="truncate text-sm font-medium text-foreground">{user.username}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/my-courses" />}>My courses</DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/account" />}>Account</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
          <LogOut data-icon="inline-start" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function Navbar({ user }) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  // Already-purchased courses live here -- a "buy more" cart icon next to
  // them is just noise, not a missing feature.
  const showCart = !pathname?.startsWith("/my-courses");

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="display text-lg font-semibold text-foreground">
          SkillBridge<span className="text-primary">.</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group relative text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
              <span className="absolute inset-x-0 -bottom-1 h-px scale-x-0 bg-foreground transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSearchOpen(true)}
            className="hidden text-muted-foreground sm:flex"
          >
            <Search data-icon="inline-start" className="size-4" />
            Search
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setSearchOpen(true)} className="sm:hidden" aria-label="Search">
            <Search className="size-4" />
          </Button>

          <ThemeToggle />

          {showCart && <CartButton />}

          <div className="hidden items-center gap-2 md:flex">
            {user ? (
              <AccountMenu user={user} />
            ) : (
              <>
                <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/sign-in" />}>
                  Sign in
                </Button>
                <Button size="sm" className="rounded-full" nativeButton={false} render={<Link href="/sign-up" />}>
                  Sign up
                </Button>
              </>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(true)}
            className="md:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-4" />
          </Button>
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="right" className="w-72">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <nav className="flex flex-col gap-1 p-4">
            {NAV_LINKS.map((link) => (
              <SheetClose
                key={link.href}
                render={<Link href={link.href} />}
                className="rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted"
              >
                {link.label}
              </SheetClose>
            ))}
            {user && (
              <>
                <SheetClose
                  render={<Link href="/my-courses" />}
                  className="rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted"
                >
                  My courses
                </SheetClose>
                <SheetClose
                  render={<Link href="/account" />}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted"
                >
                  <UserIcon className="size-4" />
                  Account
                </SheetClose>
              </>
            )}
          </nav>
          <Separator />
          <div className="flex flex-col gap-2 p-4">
            {user ? (
              <>
                <p className="px-1 text-sm text-muted-foreground">Signed in as {user.username}</p>
                <Button
                  variant="outline"
                  className="w-full justify-center"
                  onClick={() => {
                    setMobileOpen(false);
                    logout(router);
                  }}
                >
                  <LogOut data-icon="inline-start" className="size-4" />
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <SheetClose
                  render={<Link href="/sign-in" />}
                  className={buttonVariants({ variant: "outline", className: "w-full justify-center" })}
                >
                  Sign in
                </SheetClose>
                <SheetClose
                  render={<Link href="/sign-up" />}
                  className={buttonVariants({ className: "w-full justify-center rounded-full" })}
                >
                  Sign up
                </SheetClose>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
