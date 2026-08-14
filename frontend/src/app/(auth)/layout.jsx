import Link from "next/link";
import { BookOpen, Check, Sparkles } from "lucide-react";

const FEATURES = [
  "Practical, project-based courses",
  "Taught by working practitioners",
  "Learn at your own pace, own it forever",
];

export default function AuthLayout({ children }) {
  return (
    <div className="public-scheme flex min-h-screen bg-background text-foreground">
      {/* Brand panel -- desktop only. Dark green, matching the site's new
          accent (see globals.css .public-scheme), with the same soft glow +
          dot grid treatment as before. */}
      <div className="relative hidden overflow-hidden bg-green-950 lg:flex lg:w-[42%] lg:flex-col lg:justify-between lg:p-10 xl:p-14">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 20%, rgba(255,255,255,0.10), transparent 45%), radial-gradient(circle at 85% 85%, rgba(134,239,172,0.12), transparent 40%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />

        <div className="animate-in fade-in slide-in-from-left-4 relative duration-700">
          <Link href="/" className="display flex w-fit items-center gap-2 text-lg font-semibold text-white">
            <span className="flex size-8 items-center justify-center rounded-lg bg-white text-sm text-green-950">
              S
            </span>
            SkillBridge<span className="text-primary">.</span>
          </Link>
        </div>

        <div className="animate-in fade-in slide-in-from-left-4 relative delay-150 duration-700">
          <Sparkles className="mb-5 size-6 text-primary" />
          <h2 className="display max-w-sm text-3xl font-semibold tracking-tight text-white">
            Learn from people who actually build the thing.
          </h2>
          <p className="mt-3 max-w-sm text-sm text-green-200/70">
            Focused, practical courses taught by working practitioners — no fluff, no filler
            modules.
          </p>

          <ul className="mt-8 flex flex-col gap-3">
            {FEATURES.map((feature) => (
              <li key={feature} className="flex items-center gap-2.5 text-sm text-green-100/90">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <Check className="size-3" />
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-in fade-in relative flex items-center gap-2 text-xs text-green-200/50 delay-300 duration-700">
          <BookOpen className="size-3.5" />
          Courses across development, design, data, and more.
        </div>
      </div>

      {/* Form panel */}
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="animate-in fade-in slide-in-from-bottom-4 w-full duration-500">{children}</div>
      </div>
    </div>
  );
}
