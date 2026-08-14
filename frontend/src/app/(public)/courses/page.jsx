import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import CourseCard from "@/components/public/course-card";
import CourseFilters from "@/components/public/course-filters";
import EmptyState from "@/components/public/empty-state";
import ErrorState from "@/components/public/error-state";
import CoursePagination from "@/components/public/pagination";
import { publicGet } from "@/lib/publicApi";

const PAGE_SIZE = 12;

function toEntries(params) {
  // searchParams values can be a string or (for repeated keys, like level)
  // a string[] -- normalize to a flat list of [key, value] pairs.
  const entries = [];
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined) continue;
    if (Array.isArray(value)) value.forEach((v) => entries.push([key, v]));
    else entries.push([key, value]);
  }
  return entries;
}

function buildDjangoQuery(params, page) {
  const qs = new URLSearchParams();
  for (const [key, value] of toEntries(params)) {
    if (key === "page") continue;
    qs.append(key, value);
  }
  qs.set("page", String(page));
  qs.set("page_size", String(PAGE_SIZE));
  return qs.toString();
}

export default async function CoursesPage({ searchParams }) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const hasFilters = toEntries(params).some(([key]) => key !== "page");

  let data = null;
  let error = null;
  try {
    data = await publicGet(`/api/catalog/courses/?${buildDjangoQuery(params, page)}`);
  } catch (err) {
    error = err;
  }

  const pageCount = data ? Math.max(1, Math.ceil((data.count ?? 0) / PAGE_SIZE)) : 1;

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <h1 className="display text-3xl font-semibold tracking-tight text-foreground">Courses</h1>
      <p className="tabular mt-1 text-sm text-muted-foreground">{data?.count ?? 0} courses</p>

      <Suspense fallback={<div className="mt-6 h-40 animate-pulse rounded-xl border border-border bg-card" />}>
        <CourseFilters />
      </Suspense>

      {error ? (
        <ErrorState title="Couldn't load courses." error={error} />
      ) : data.results.length === 0 ? (
        <EmptyState
          title={
            hasFilters
              ? "No courses match those filters — try a broader category."
              : "No courses are published yet."
          }
          action={
            hasFilters ? (
              <Button variant="outline" size="sm" nativeButton={false} render={<Link href="/courses" />}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="animate-in fade-in slide-in-from-bottom-2 mt-8 grid grid-cols-1 gap-4 duration-500 sm:grid-cols-2 lg:grid-cols-3">
            {data.results.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
          <div className="mt-10">
            <CoursePagination page={page} pageCount={pageCount} basePath="/courses" extraParams={params} />
          </div>
        </>
      )}
    </div>
  );
}
