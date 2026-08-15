import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import CategorySlider from "@/components/public/category-slider";
import CourseCard from "@/components/public/course-card";
import FeatureGrid from "@/components/public/feature-grid";
import { OpenBookArt, PlayScreenArt } from "@/components/public/hero-art";
import HowItWorks from "@/components/public/how-it-works";
import InstructorSpotlight from "@/components/public/instructor-spotlight";
import { publicGet } from "@/lib/publicApi";
import { cn } from "@/lib/utils";

async function loadHomeData() {
  try {
    const [featured, trending, newest, categories, instructors, courseCount, instructorCount] =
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
      ]);
    return {
      featured: featured ?? [],
      trending: trending ?? [],
      newest: newest ?? [],
      categories: categories?.results ?? [],
      instructors: instructors?.results ?? [],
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
      stats: { courses: 0, categories: 0, instructors: 0 },
    };
  }
}

function CollageTile({ Art, className, bg }) {
  return (
    <div className={cn("absolute overflow-hidden rounded-2xl border-2 border-foreground/90 p-6", bg, className)}>
      <Art className="size-full text-foreground" />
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
        <div className="animate-in fade-in slide-in-from-bottom-2 mt-6 grid grid-cols-1 gap-4 duration-700 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </div>
    </section>
  );
}

const STAT_ITEMS = [
  { key: "courses", icon: BookOpen, label: "Courses" },
  { key: "categories", icon: Layers, label: "Categories" },
  { key: "instructors", icon: GraduationCap, label: "Instructors" },
];

export default async function HomePage() {
  const { featured, trending, newest, categories, instructors, stats } = await loadHomeData();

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
              Practitioner-taught courses
            </p>
            <h1 className="display animate-in fade-in slide-in-from-bottom-3 mt-4 text-4xl font-bold tracking-tight text-foreground duration-700 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]">
              Education at your fingertips.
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
                Get started
                <ArrowRight
                  data-icon="inline-end"
                  className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </Button>
              <Link
                href="/courses"
                className="text-sm font-semibold text-foreground underline decoration-2 underline-offset-4 transition-opacity hover:opacity-70"
              >
                Search courses
              </Link>
            </div>

            <dl className="animate-in fade-in slide-in-from-bottom-3 mt-10 flex flex-wrap gap-x-8 gap-y-4 delay-300 duration-700">
              {STAT_ITEMS.map(({ key, icon: Icon, label }) => (
                <div key={key} className="flex items-center gap-2.5">
                  <Icon className="size-4 text-primary" aria-hidden />
                  <div>
                    <dt className="sr-only">{label}</dt>
                    <dd className="tabular text-lg leading-none font-bold text-foreground">
                      {stats[key]}+
                    </dd>
                    <dd className="mt-1 text-xs text-muted-foreground">{label}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative hidden h-[380px] lg:block">
            <span className="absolute top-2 left-4 size-14 border-2 border-primary" aria-hidden />
            <CollageTile Art={OpenBookArt} bg="bg-amber-200" className="top-6 left-8 h-64 w-56" />
            <CollageTile Art={PlayScreenArt} bg="bg-emerald-100" className="right-6 bottom-2 h-56 w-52" />
            <span className="absolute right-16 bottom-36 size-12 border-2 border-emerald-500" aria-hidden />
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
            <div className="mt-6">
              <CategorySlider categories={categories} />
            </div>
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
