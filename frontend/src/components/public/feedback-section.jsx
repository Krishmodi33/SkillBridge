"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Reveal from "@/components/public/reveal";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 3;
const INTERVAL_MS = 5000;

function initials(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Homepage's public feedback wall -- pulled live from
 * GET /api/feedback/ (backend/feedback/views.py), which only ever returns
 * rows an admin has approved (Feedback.is_published). Nothing here is
 * hardcoded copy; it's real submissions from the Feedback page.
 *
 * Auto-rotates through the feedback 3 at a time and loops back to the
 * start -- same setInterval + pause-on-hover/focus approach as
 * category-slider.jsx, no animation library, and auto-play is skipped
 * entirely for prefers-reduced-motion. */
export default function FeedbackSection({ feedback }) {
  const pageCount = Math.max(1, Math.ceil(feedback.length / PAGE_SIZE));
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

  if (feedback.length === 0) return null;

  const visible = feedback.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  return (
    <section className="border-t border-border bg-muted/30 py-14">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="eyebrow text-primary">Learner feedback</p>
            <h2 className="display mt-2 text-2xl font-bold text-foreground sm:text-3xl">
              What people are saying.
            </h2>
          </div>
          <Link
            href="/feedback"
            className="hidden shrink-0 text-sm font-medium text-foreground underline decoration-2 underline-offset-4 hover:opacity-70 sm:block"
          >
            Share your feedback
          </Link>
        </div>

        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          className="mt-8"
        >
          <div
            key={page}
            className="animate-in fade-in slide-in-from-right-3 grid grid-cols-1 gap-4 duration-500 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visible.map(({ id, rating, message, reviewer_name, reviewer_avatar }, i) => (
              <Reveal key={id} delay={i * 100} className="h-full">
                <figure className="flex h-full flex-col gap-4 rounded-2xl border-2 border-foreground/90 bg-card p-6">
                  <div className="flex items-center gap-0.5 text-primary" aria-hidden>
                    {Array.from({ length: 5 }).map((_, star) => (
                      <Star key={star} className={star < rating ? "size-3.5 fill-current" : "size-3.5 text-border"} />
                    ))}
                  </div>
                  <blockquote className="text-sm leading-relaxed text-foreground">&ldquo;{message}&rdquo;</blockquote>
                  <figcaption className="mt-auto flex items-center gap-3 border-t border-border pt-4">
                    <Avatar size="sm">
                      <AvatarImage src={reviewer_avatar || undefined} />
                      <AvatarFallback className="text-xs font-semibold">{initials(reviewer_name)}</AvatarFallback>
                    </Avatar>
                    <p className="text-sm font-semibold text-foreground">{reviewer_name}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>

          {pageCount > 1 && (
            <div className="mt-6 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => goTo(page - 1)}
                aria-label="Previous feedback"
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
                    aria-label={`Go to feedback page ${i + 1}`}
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
                aria-label="Next feedback"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          )}
        </div>

        <Link
          href="/feedback"
          className="mt-6 block text-center text-sm font-medium text-foreground underline decoration-2 underline-offset-4 hover:opacity-70 sm:hidden"
        >
          Share your feedback
        </Link>
      </div>
    </section>
  );
}
