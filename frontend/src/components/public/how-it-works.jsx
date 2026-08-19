import { Compass, GraduationCap, Wallet } from "lucide-react";
import Reveal from "@/components/public/reveal";

const STEPS = [
  {
    icon: Compass,
    step: "01",
    title: "Browse & preview",
    body: "Filter by category, level, or price, then watch a free preview lesson before you commit to anything.",
  },
  {
    icon: Wallet,
    step: "02",
    title: "Enroll",
    body: "Free courses are instant. Paid ones are a single checkout — no subscription, no recurring charge.",
  },
  {
    icon: GraduationCap,
    step: "03",
    title: "Learn at your pace",
    body: "Work through sections and lessons in order or skip ahead. Your progress is saved automatically.",
  },
];

export default function HowItWorks() {
  return (
    <section className="border-t border-border bg-muted/30 py-14">
      <div className="mx-auto max-w-6xl px-6">
        <p className="eyebrow text-primary">How it works</p>
        <h2 className="display mt-2 max-w-lg text-2xl font-bold text-foreground sm:text-3xl">
          Three steps, no fine print.
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, step, title, body }, i) => (
            <Reveal key={step} delay={i * 120} className="relative">
              <div className="rounded-2xl border-2 border-foreground/90 bg-card p-6">
                <div className="flex items-center justify-between">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <Icon className="size-5" />
                  </div>
                  <span className="tabular text-3xl font-bold text-foreground/10">{step}</span>
                </div>
                <h3 className="display mt-4 text-base font-semibold text-foreground">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
              {i < STEPS.length - 1 && (
                <span
                  className="absolute top-1/2 -right-4 hidden h-px w-4 -translate-y-1/2 bg-border md:block"
                  aria-hidden
                />
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
