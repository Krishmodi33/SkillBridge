"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Loader2, TrendingUp } from "lucide-react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { rupees } from "@/lib/format";
import { publicGetClient } from "@/lib/publicClient";

/** Wraps the substring of `text` that matches `query` in a <mark>, so a hit
 * on "react" jumps out inside "Modern React with Next.js". Case-insensitive,
 * first match only -- good enough for a title, not a full text index. */
function Highlight({ text, query }) {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const index = text.toLowerCase().indexOf(trimmed.toLowerCase());
  if (index === -1) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded-xs bg-foreground/15 text-foreground">
        {text.slice(index, index + trimmed.length)}
      </mark>
      {text.slice(index + trimmed.length)}
    </>
  );
}

/** One course row, shared between the "Suggested" list (shown before the
 * visitor types anything) and the live search results below it. */
function CourseRow({ course, query, onSelect }) {
  return (
    <CommandItem value={course.slug} onSelect={onSelect} className="gap-3">
      <div className="relative size-9 shrink-0 overflow-hidden rounded-md bg-muted">
        {course.thumbnail ? (
          <Image src={course.thumbnail} alt="" fill className="object-cover" sizes="36px" />
        ) : (
          <BookOpen className="absolute inset-0 m-auto size-4 text-muted-foreground" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-foreground">
          <Highlight text={course.title} query={query} />
        </p>
        <p className="truncate text-xs text-muted-foreground">{course.instructor_name}</p>
      </div>
      <span className="tabular shrink-0 text-xs text-muted-foreground">{rupees(course.effective_price)}</span>
    </CommandItem>
  );
}

export default function SearchDialog({ open, onOpenChange }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // Shown in place of an empty dialog before the visitor types anything --
  // fetched once per open, not once per component instance, so it's fresh
  // whenever they reopen the palette later in the session.
  const [suggested, setSuggested] = useState([]);
  const [suggestedLoading, setSuggestedLoading] = useState(false);

  useEffect(() => {
    if (open) return;
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onOpenChange(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    setSuggestedLoading(true);
    publicGetClient("/api/catalog/courses/trending/")
      .then((data) => setSuggested(Array.isArray(data) ? data.slice(0, 5) : []))
      .catch(() => setSuggested([]))
      .finally(() => setSuggestedLoading(false));
  }, [open]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setTotal(0);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const data = await publicGetClient(
          `/api/catalog/courses/?search=${encodeURIComponent(trimmed)}&page_size=6`
        );
        setResults(data.results ?? []);
        setTotal(data.count ?? data.results?.length ?? 0);
      } catch {
        setResults([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const trimmedQuery = query.trim();
  const visibleResults = trimmedQuery ? results : [];
  const hasMore = total > visibleResults.length;

  // Reset in the event handler, not an effect -- this only ever needs to
  // run in direct response to the dialog closing, not "whenever open is
  // false" (which includes the initial render).
  function handleOpenChange(next) {
    if (!next) {
      setQuery("");
      setResults([]);
      setTotal(0);
      setLoading(false);
    }
    onOpenChange(next);
  }

  function goToCourse(slug) {
    handleOpenChange(false);
    router.push(`/courses/${slug}`);
  }

  function viewAllResults() {
    handleOpenChange(false);
    router.push(`/courses?search=${encodeURIComponent(trimmedQuery)}`);
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Search courses"
      description="Search SkillBridge courses"
    >
      <Command shouldFilter={false}>
        <CommandInput placeholder="Search courses…" value={query} onValueChange={setQuery} />
        <CommandList>
          {!trimmedQuery && (
            <>
              {suggestedLoading && (
                <div className="flex items-center gap-2 px-3 py-6 text-sm text-muted-foreground">
                  <Loader2 className="size-4 shrink-0 animate-spin" />
                  Loading suggestions…
                </div>
              )}
              {!suggestedLoading && suggested.length > 0 && (
                <CommandGroup
                  heading={
                    <span className="flex items-center gap-1.5">
                      <TrendingUp className="size-3.5" />
                      Trending courses
                    </span>
                  }
                >
                  {suggested.map((course) => (
                    <CourseRow key={course.id} course={course} query="" onSelect={() => goToCourse(course.slug)} />
                  ))}
                </CommandGroup>
              )}
              {!suggestedLoading && suggested.length === 0 && (
                <CommandEmpty>Start typing to search courses.</CommandEmpty>
              )}
            </>
          )}

          {trimmedQuery && loading && (
            <div className="flex items-center gap-2 px-3 py-6 text-sm text-muted-foreground">
              <Loader2 className="size-4 shrink-0 animate-spin" />
              Searching…
            </div>
          )}
          {trimmedQuery && !loading && visibleResults.length === 0 && (
            <CommandEmpty>No courses match &quot;{trimmedQuery}&quot;.</CommandEmpty>
          )}
          {trimmedQuery && !loading && visibleResults.length > 0 && (
            <CommandGroup heading="Courses">
              {visibleResults.map((course) => (
                <CourseRow key={course.id} course={course} query={trimmedQuery} onSelect={() => goToCourse(course.slug)} />
              ))}
            </CommandGroup>
          )}
          {trimmedQuery && !loading && hasMore && (
            <>
              <CommandSeparator />
              <CommandGroup>
                <CommandItem value="__view-all__" onSelect={viewAllResults} className="justify-between text-muted-foreground">
                  <span>
                    View all {total} results for &quot;{trimmedQuery}&quot;
                  </span>
                  <ArrowRight className="size-4 shrink-0" />
                </CommandItem>
              </CommandGroup>
            </>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
