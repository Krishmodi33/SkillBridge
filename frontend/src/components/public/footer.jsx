import Link from "next/link";

const COLUMNS = [
  {
    heading: "Learn",
    links: [
      { href: "/courses", label: "Courses" },
      { href: "/categories", label: "Categories" },
      { href: "/instructors", label: "Instructors" },
    ],
  },
  {
    heading: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/feedback", label: "Feedback" },
    ],
  },
  {
    heading: "Account",
    links: [
      { href: "/sign-in", label: "Sign in" },
      { href: "/sign-up", label: "Sign up" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-green-950">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2">
            <p className="display text-lg font-semibold text-white">
              SkillBridge<span className="text-primary">.</span>
            </p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-green-200/70">
              Focused, practical courses taught by working practitioners — no fluff, no filler
              modules.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.heading}>
              <p className="eyebrow text-green-200/50">{col.heading}</p>
              <ul className="mt-3 flex flex-col gap-2">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-green-100/80 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-green-200/40">© {new Date().getFullYear()} SkillBridge. All rights reserved.</p>
          <p className="text-xs text-green-200/40">Built for learners who&apos;d rather build than binge lectures.</p>
        </div>
      </div>
    </footer>
  );
}
