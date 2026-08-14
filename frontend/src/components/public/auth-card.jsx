import Link from "next/link";

/** Shared shell for /sign-in and /sign-up -- logo (mobile only; the
 * desktop brand panel in (auth)/layout.jsx already shows it), title, card,
 * footer toggle link. Both forms render their own fields as children. */
export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="mx-auto w-full max-w-sm">
      <Link
        href="/"
        className="display flex w-fit items-center gap-2 text-lg font-semibold text-foreground lg:hidden"
      >
        <span className="flex size-8 items-center justify-center rounded-lg bg-foreground text-sm text-background">
          S
        </span>
        SkillBridge
      </Link>

      <div className="mt-8 rounded-2xl border border-border bg-card p-6 ring-1 ring-foreground/[0.03] sm:p-7 lg:mt-0">
        <h1 className="display text-2xl font-semibold text-foreground">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>}
        <div className="mt-7">{children}</div>
      </div>

      {footer && <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>}
    </div>
  );
}
