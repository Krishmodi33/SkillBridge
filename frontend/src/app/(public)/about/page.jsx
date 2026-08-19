import Link from "next/link";
import { ArrowRight, BadgeIndianRupee, BookOpen, GraduationCap, Layers, Repeat2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import AnimatedStat from "@/components/public/animated-stat";
import Reveal from "@/components/public/reveal";
import { publicGet } from "@/lib/publicApi";

export const metadata = { title: "About — SkillBridge" };

async function loadStats() {
  try {
    const [courseCount, categoryCount, instructorCount] = await Promise.all([
      publicGet("/api/catalog/courses/?page_size=1"),
      publicGet("/api/catalog/categories/?page_size=1"),
      publicGet("/api/instructors/instructors/?page_size=1"),
    ]);
    return {
      courses: courseCount?.count ?? 0,
      categories: categoryCount?.count ?? 0,
      instructors: instructorCount?.count ?? 0,
    };
  } catch {
    return { courses: 0, categories: 0, instructors: 0 };
  }
}

const STAT_ITEMS = [
  { key: "courses", icon: BookOpen, label: "Courses" },
  { key: "categories", icon: Layers, label: "Categories" },
  { key: "instructors", icon: GraduationCap, label: "Instructors" },
];

const PRINCIPLES = [
  {
    icon: BookOpen,
    title: "Taught by practitioners",
    body: "Every course is organized by category and taught by a working instructor rather than a professional presenter. It's broken into sections and lessons — video, article, PDF, or quiz — so you can see exactly what's covered, and preview a lesson or two before you pay for anything.",
  },
  {
    icon: Repeat2,
    title: "Structured, at your own pace",
    body: "Instructors set their own curriculum, pricing, and pace — not a script written by someone else. Progress is tracked per lesson, so picking a course back up after a break puts you where you left off, not back at the start.",
  },
  {
    icon: BadgeIndianRupee,
    title: "Pay once, no subscriptions",
    body: "There's no subscription tier and no bundling — you pay for the course you want, or take the free ones. New courses get added as instructors publish them; browse by category if you know roughly what you want, or search if you know the course.",
  },
];

export default async function AboutPage() {
  const stats = await loadStats();

  return (
    <div>
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 -z-10 opacity-[0.4] [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black_40%,transparent_100%)]"
          aria-hidden
        />
        <div className="mx-auto max-w-3xl px-6 pt-14 pb-10 text-center">
          <p className="eyebrow inline-flex items-center gap-2 rounded-full border border-primary/30 bg-accent px-3 py-1 text-primary">
            About SkillBridge
          </p>
          <h1 className="display mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Courses taught by people who do the work.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
            SkillBridge is a catalog of paid and free courses — no subscription, no filler, and no
            professional presenters reading someone else&apos;s script.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href="/courses" />}
              className="group rounded-full transition-transform active:scale-[0.98]"
            >
              Browse courses
              <ArrowRight
                data-icon="inline-end"
                className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </Button>
            <Link
              href="/instructors"
              className="text-sm font-semibold text-foreground underline decoration-2 underline-offset-4 transition-opacity hover:opacity-70"
            >
              Meet the instructors
            </Link>
          </div>
        </div>

        <div className="mx-auto flex max-w-3xl flex-wrap justify-center gap-3 px-6 pb-14">
          {STAT_ITEMS.map(({ key, icon: Icon, label }) => (
            <div
              key={key}
              className="group flex flex-col gap-3 rounded-2xl border-2 border-foreground/90 bg-card px-4 py-3.5 transition-all duration-200 hover:-translate-y-1"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-transform duration-300 group-hover:scale-105">
                <Icon className="size-4" aria-hidden />
              </span>
              <div>
                <p className="tabular text-xl leading-none font-bold text-foreground">
                  <AnimatedStat value={stats[key]} />+
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border py-14">
        <div className="mx-auto max-w-6xl px-6">
          <p className="eyebrow text-primary">How it works</p>
          <h2 className="display mt-2 max-w-lg text-2xl font-bold text-foreground sm:text-3xl">
            What makes it different.
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {PRINCIPLES.map(({ icon: Icon, title, body }, i) => (
              <Reveal key={title} delay={i * 100} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border-2 border-foreground/90 bg-card p-6">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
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

      <section className="relative overflow-hidden border-t border-border bg-green-950">
        <div
          className="absolute inset-0 -z-10 opacity-[0.15] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]"
          aria-hidden
        />
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-16 sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow text-emerald-400">Get started today</p>
            <h2 className="display mt-2 text-3xl font-bold text-white">Ready to start learning?</h2>
            <p className="mt-2 max-w-md text-sm text-green-200/70">
              Create a free account and enroll in a course today — paid or free, at your own pace.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href="/sign-up" />}
              className="rounded-full transition-transform active:scale-[0.98]"
            >
              Get started
            </Button>
            <Link
              href="/courses"
              className="rounded-full border-2 border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-white/60"
            >
              Browse courses
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
