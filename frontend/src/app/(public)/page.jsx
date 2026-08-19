import Image from "next/image";
import Link from "next/link";
import { ArrowRight, GraduationCap, Lightbulb, PenLine, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import AnimatedStat from "@/components/public/animated-stat";
import CategorySlider from "@/components/public/category-slider";
import CourseCard from "@/components/public/course-card";
import FeatureGrid from "@/components/public/feature-grid";
import FeedbackSection from "@/components/public/feedback-section";
import HowItWorks from "@/components/public/how-it-works";
import InstructorSpotlight from "@/components/public/instructor-spotlight";
import Reveal from "@/components/public/reveal";
import { publicGet } from "@/lib/publicApi";
import { cn } from "@/lib/utils";

async function loadHomeData() {
  try {
    const [featured, trending, newest, categories, instructors, courseCount, instructorCount, feedback] =
      await Promise.all([
        publicGet("/api/catalog/courses/featured/"),
        publicGet("/api/catalog/courses/trending/"),
        publicGet("/api/catalog/courses/newest/"),
        // page_size=60 (StandardPagination's max) -- the slider paginates
        // the full list client-side 6 at a time, so this needs everything,
        // not just the first page.
        publicGet("/api/catalog/categories/?page_size=60"),
        publicGet("/api/instructors/instructors/?page_size=4"),
        publicGet("/api/catalog/courses/?page_size=1"),
        publicGet("/api/instructors/instructors/?page_size=1"),
        publicGet("/api/feedback/"),
      ]);
    return {
      featured: featured ?? [],
      trending: trending ?? [],
      newest: newest ?? [],
      categories: categories?.results ?? [],
      instructors: instructors?.results ?? [],
      feedback: feedback ?? [],
      stats: {
        courses: courseCount?.count ?? 0,
        categories: categories?.count ?? 0,
        instructors: instructorCount?.count ?? 0,
      },
    };
  } catch {
    return {
      featured: [],
      trending: [],
      newest: [],
      categories: [],
      instructors: [],
      feedback: [],
      stats: { courses: 0, categories: 0, instructors: 0 },
    };
  }
}

function InstructorAvatar({ instructor }) {
  return (
    <div className="relative size-9 shrink-0 overflow-hidden rounded-full border-2 border-background bg-accent">
      {instructor.avatar ? (
        <Image src={instructor.avatar} alt="" fill className="object-cover" sizes="36px" />
      ) : (
        <span className="flex size-full items-center justify-center text-xs font-semibold text-accent-foreground">
          {instructor.full_name?.[0] ?? "?"}
        </span>
      )}
    </div>
  );
}

function CourseRow({ eyebrow, title, href, courses, muted }) {
  if (courses.length === 0) return null;
  return (
    <section className={cn("border-t border-border py-14", muted && "bg-muted/30")}>
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex items-baseline justify-between">
          <div>
            {eyebrow && <p className="eyebrow text-primary">{eyebrow}</p>}
            <h2 className="display mt-2 text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
          </div>
          <Link
            href={href}
            className="text-sm font-medium text-foreground underline decoration-2 underline-offset-4 hover:opacity-70"
          >
            Explore more
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((course, i) => (
            <Reveal key={course.id} delay={i * 80} className="h-full">
              <CourseCard course={course} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const { featured, trending, newest, categories, instructors, feedback, stats } = await loadHomeData();

  return (
    <div>
      <section className="relative overflow-hidden">
        {/* Faint dot grid behind the hero -- pure CSS, no image asset. */}
        <div
          className="absolute inset-0 -z-10 opacity-[0.4] [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black_40%,transparent_100%)]"
          aria-hidden
        />
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 pt-16 pb-10 lg:grid-cols-2 lg:gap-16 lg:pt-24 lg:pb-14">
          <div>
            <p className="eyebrow animate-in fade-in slide-in-from-bottom-2 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-accent px-3 py-1 text-primary duration-500">
              Gateway to lifelong learning
            </p>
            <h1 className="display animate-in fade-in slide-in-from-bottom-3 mt-4 text-4xl font-bold tracking-tight text-foreground duration-700 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]">
              Unlock your potential with{" "}
              <span className="text-primary underline decoration-4 decoration-primary/40 underline-offset-8">
                online learning
              </span>
              .
            </h1>
            <p className="animate-in fade-in slide-in-from-bottom-3 mt-5 max-w-md text-base text-muted-foreground delay-100 duration-700">
              Focused, practical courses taught by working practitioners — no fluff, no filler modules.
            </p>
            <div className="animate-in fade-in slide-in-from-bottom-3 mt-8 flex flex-wrap items-center gap-5 delay-200 duration-700">
              <Button
                size="lg"
                nativeButton={false}
                render={<Link href="/courses" />}
                className="group rounded-full transition-transform active:scale-[0.98]"
              >
                View all courses
                <ArrowRight
                  data-icon="inline-end"
                  className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </Button>

              {instructors.length > 0 && (
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-3">
                    {instructors.slice(0, 3).map((instructor) => (
                      <InstructorAvatar key={instructor.id} instructor={instructor} />
                    ))}
                  </div>
                  <div>
                    <p className="text-sm leading-none font-semibold text-foreground">
                      <AnimatedStat value={stats.instructors} />+ instructors
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">Teaching live, practical courses</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="relative hidden lg:block">
            {/* Everything below is positioned relative to this exact box (not
                the wider column), so badges and doodles hug the photo's own
                edges instead of floating in the column's side margins. */}
            <div className="relative mx-auto aspect-[4/5] w-full max-w-sm">
              <div className="absolute inset-0 overflow-hidden rounded-[2.5rem] border-2 border-foreground/90 bg-muted shadow-xl shadow-foreground/5">
                <Image
                  src="/images/hero-learning-2.webp"
                  alt="Two learners smiling and going through a lesson together on a tablet"
                  fill
                  priority
                  className="object-cover"
                  sizes="(min-width: 1024px) 420px, 90vw"
                />
              </div>

              <span
                style={{ animationDelay: "0ms" }}
                className="animate-float absolute -top-4 right-8 flex size-11 items-center justify-center rounded-full border-2 border-foreground/90 bg-background text-primary shadow-md shadow-foreground/5"
              >
                <PenLine className="size-5" aria-hidden />
              </span>
              <span
                style={{ animationDelay: "900ms" }}
                className="animate-float absolute top-1/2 -right-5 flex size-10 items-center justify-center rounded-full border-2 border-foreground/90 bg-background text-emerald-500 shadow-md shadow-foreground/5"
              >
                <Lightbulb className="size-4" aria-hidden />
              </span>

              <div
                style={{ animationDelay: "400ms" }}
                className="animate-float absolute top-10 -left-8 flex items-center gap-3 rounded-2xl border-2 border-foreground/90 bg-card p-3.5 pr-5 shadow-lg shadow-foreground/5"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <GraduationCap className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="tabular text-xl leading-none font-bold text-foreground">
                    <AnimatedStat value={stats.courses} />+
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">Online courses</p>
                </div>
              </div>

              <div
                style={{ animationDelay: "1200ms" }}
                className="animate-float absolute -right-6 -bottom-6 flex items-center gap-3 rounded-2xl border-2 border-foreground/90 bg-card p-3.5 pr-5 shadow-lg shadow-foreground/5"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Users className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="tabular text-xl leading-none font-bold text-foreground">
                    <AnimatedStat value={stats.categories} />+
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">Categories</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="border-t border-border py-14">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="eyebrow text-primary">Browse</p>
                <h2 className="display mt-2 text-2xl font-bold text-foreground sm:text-3xl">Categories</h2>
              </div>
              <Link
                href="/categories"
                className="text-sm font-medium text-foreground underline decoration-2 underline-offset-4 hover:opacity-70"
              >
                Explore more
              </Link>
            </div>
            <Reveal className="mt-6">
              <CategorySlider categories={categories} />
            </Reveal>
          </div>
        </section>
      )}

      <CourseRow eyebrow="Handpicked" title="Popular courses" href="/courses" courses={featured} />

      <FeatureGrid />

      <HowItWorks />

      <CourseRow
        eyebrow="On the rise"
        title="Trending now"
        href="/courses?ordering=-created_at"
        courses={trending}
        muted
      />

      <InstructorSpotlight instructors={instructors} />

      <CourseRow
        eyebrow="Just added"
        title="New & noteworthy"
        href="/courses?ordering=-created_at"
        courses={newest}
      />

      <FeedbackSection feedback={feedback} />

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
