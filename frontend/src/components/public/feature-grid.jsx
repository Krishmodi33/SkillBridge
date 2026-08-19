import { BadgeIndianRupee, Layers, PlayCircle, Repeat2, ShieldCheck, Users } from "lucide-react";
import Reveal from "@/components/public/reveal";

// Static value-prop grid for the home page -- every claim here is backed by
// how the product actually works (see about/page.jsx), not marketing filler.
const FEATURES = [
  {
    icon: Users,
    title: "Taught by practitioners",
    body: "Every instructor sets their own curriculum from real work experience, not a script written by someone else.",
  },
  {
    icon: PlayCircle,
    title: "Preview before you pay",
    body: "Watch a free lesson or two from any course before enrolling, so you know what you're getting.",
  },
  {
    icon: Repeat2,
    title: "Pick up where you left off",
    body: "Progress is tracked lesson by lesson, so a break in your schedule never means starting over.",
  },
  {
    icon: BadgeIndianRupee,
    title: "No subscriptions, no bundles",
    body: "Pay once for the course you want, or take the free ones. No recurring charges hiding in the fine print.",
  },
  {
    icon: Layers,
    title: "Structured, not sprawling",
    body: "Every course is broken into sections and lessons — video, article, PDF, or quiz — so scope is clear upfront.",
  },
  {
    icon: ShieldCheck,
    title: "Learn at your own pace",
    body: "No cohorts, no deadlines. Courses stay in your library and move as fast or slow as you need.",
  },
];

export default function FeatureGrid() {
  return (
    <section className="border-t border-border py-14">
      <div className="mx-auto max-w-6xl px-6">
        <p className="eyebrow text-primary">Why SkillBridge</p>
        <h2 className="display mt-2 max-w-lg text-2xl font-bold text-foreground sm:text-3xl">
          Built around actually finishing a course.
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }, i) => (
            <Reveal key={title} delay={i * 90}>
              <div className="group h-full rounded-2xl border-2 border-foreground/90 bg-card p-6 transition-all duration-200 hover:-translate-y-1">
                <div className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-transform duration-300 group-hover:scale-105">
                  <Icon className="size-5" />
                </div>
                <h3 className="display mt-4 text-base font-semibold text-foreground">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
