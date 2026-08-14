"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { categoryColour } from "@/lib/categories";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 6;
const INTERVAL_MS = 4500;

/** Auto-advancing "6 at a time" slider over the full category list --
 * plain setInterval + CSS transitions (no animation library), pauses on
 * hover/focus, and skips auto-play entirely for prefers-reduced-motion. */
export default function CategorySlider({ categories }) {
  const pageCount = Math.max(1, Math.ceil(categories.length / PAGE_SIZE));
  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const goTo = useCallback(
    (next) => setPage(((next % pageCount) + pageCount) % pageCount),
    [pageCount]
  );

  useEffect(() => {
    if (pageCount <= 1 || paused || reducedMotionRef.current) return;
    const id = setInterval(() => setPage((p) => (p + 1) % pageCount), INTERVAL_MS);
    return () => clearInterval(id);
  }, [pageCount, paused]);

  if (categories.length === 0) return null;

  const visible = categories.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        key={page}
        className="animate-in fade-in slide-in-from-right-3 grid grid-cols-2 gap-3 duration-500 sm:grid-cols-3 md:grid-cols-6"
      >
        {visible.map((category) => {
          const colour = categoryColour(category.slug);
          return (
            <Link
              key={category.slug}
              href={`/courses?category=${category.slug}`}
              className="group rounded-2xl border-2 border-foreground/90 bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <span
                className={cn("block size-2 rounded-full transition-transform duration-300 group-hover:scale-125", colour.spine)}
                aria-hidden
              />
              <p className="mt-3 text-sm font-medium text-foreground">{category.name}</p>
              <p className="tabular mt-0.5 text-xs text-muted-foreground">{category.course_count} courses</p>
            </Link>
          );
        })}
      </div>

      {pageCount > 1 && (
        <div className="mt-5 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => goTo(page - 1)}
            aria-label="Previous categories"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft className="size-4" />
          </button>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: pageCount }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Go to page ${i + 1}`}
                aria-current={i === page}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === page ? "w-5 bg-foreground" : "w-1.5 bg-border"
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => goTo(page + 1)}
            aria-label="Next categories"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
