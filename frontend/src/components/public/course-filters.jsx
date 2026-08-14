"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LEVELS } from "@/lib/categories";
import { publicGetClient } from "@/lib/publicClient";

const ALL_CATEGORIES = "__all__";
const SORTS = [
  { value: "-created_at", label: "Newest" },
  { value: "price", label: "Price: low to high" },
  { value: "-price", label: "Price: high to low" },
  { value: "title", label: "Title: A to Z" },
];

/** Replaces (not merges) the given keys in the current URL's search params
 * and always resets to page 1, since any filter change invalidates the
 * current page of results. */
function useUpdateParams() {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (updates) => {
    const qs = new URLSearchParams(searchParams);
    qs.delete("page");
    for (const [key, value] of Object.entries(updates)) {
      qs.delete(key);
      if (Array.isArray(value)) {
        value.forEach((v) => qs.append(key, v));
      } else if (value) {
        qs.set(key, value);
      }
    }
    const s = qs.toString();
    router.push(s ? `/courses?${s}` : "/courses");
  };
}

export default function CourseFilters() {
  const searchParams = useSearchParams();
  const updateParams = useUpdateParams();

  const [categories, setCategories] = useState([]);
  const [searchValue, setSearchValue] = useState(searchParams.get("search") ?? "");
  const firstRender = useRef(true);

  useEffect(() => {
    publicGetClient("/api/catalog/categories/?page_size=60")
      .then((data) => setCategories(data.results ?? []))
      .catch(() => setCategories([]));
  }, []);

  // Debounce the search box only -- every other control updates the URL
  // immediately on change.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const timer = setTimeout(() => updateParams({ search: searchValue }), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchValue]);

  const category = searchParams.get("category") ?? "";
  const sort = searchParams.get("ordering") ?? "-created_at";
  const isFree = searchParams.get("is_free") === "true";
  const levels = searchParams.getAll("level");
  const minPrice = searchParams.get("min_price") ?? "";
  const maxPrice = searchParams.get("max_price") ?? "";

  const hasFilters = Boolean(category || levels.length || isFree || minPrice || maxPrice || searchValue);

  // Base UI's <Select> only shows a friendly label in the trigger when it's
  // given this value->label map -- without it, <SelectValue> falls back to
  // rendering the raw value ("__all__", "-created_at", ...).
  const categorySelectItems = [
    { value: ALL_CATEGORIES, label: "All categories" },
    ...categories.map((c) => ({ value: c.slug, label: c.name })),
  ];

  function toggleLevel(value, checked) {
    const next = checked ? [...levels, value] : levels.filter((l) => l !== value);
    updateParams({ level: next });
  }

  function clearAll() {
    setSearchValue("");
    updateParams({ category: "", level: [], is_free: "", min_price: "", max_price: "", search: "" });
  }

  return (
    <div className="mt-6 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="w-full min-w-0 sm:w-48 sm:flex-1">
          <Label htmlFor="course-search" className="mb-1.5 text-xs text-muted-foreground">
            Search
          </Label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="course-search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search courses…"
              className="h-9 pl-8"
            />
          </div>
        </div>

        <div className="w-full sm:w-44">
          <Label className="mb-1.5 text-xs text-muted-foreground">Category</Label>
          <Select
            items={categorySelectItems}
            value={category || ALL_CATEGORIES}
            onValueChange={(v) => updateParams({ category: v === ALL_CATEGORIES ? "" : v })}
          >
            <SelectTrigger className="h-9 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.slug} value={c.slug}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-full sm:w-44">
          <Label className="mb-1.5 text-xs text-muted-foreground">Sort by</Label>
          <Select items={SORTS} value={sort} onValueChange={(v) => updateParams({ ordering: v })}>
            <SelectTrigger className="h-9 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORTS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex w-full gap-2 sm:w-auto">
          <div className="w-1/2 sm:w-24">
            <Label htmlFor="min-price" className="mb-1.5 text-xs text-muted-foreground">
              Min ₹
            </Label>
            <Input
              id="min-price"
              type="number"
              min="0"
              defaultValue={minPrice}
              onBlur={(e) => updateParams({ min_price: e.target.value })}
              className="tabular h-9"
            />
          </div>
          <div className="w-1/2 sm:w-24">
            <Label htmlFor="max-price" className="mb-1.5 text-xs text-muted-foreground">
              Max ₹
            </Label>
            <Input
              id="max-price"
              type="number"
              min="0"
              defaultValue={maxPrice}
              onBlur={(e) => updateParams({ max_price: e.target.value })}
              className="tabular h-9"
            />
          </div>
        </div>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearAll} className="w-full text-muted-foreground sm:w-auto">
            <X data-icon="inline-start" className="size-4" />
            Clear filters
          </Button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-border pt-4">
        <span className="text-xs text-muted-foreground">Level</span>
        {LEVELS.map((level) => (
          <label key={level.value} className="flex items-center gap-1.5 text-sm text-foreground">
            <Checkbox
              checked={levels.includes(level.value)}
              onCheckedChange={(checked) => toggleLevel(level.value, checked === true)}
            />
            {level.label}
          </label>
        ))}

        <Separator />

        <label className="flex items-center gap-1.5 text-sm text-foreground">
          <Checkbox checked={isFree} onCheckedChange={(checked) => updateParams({ is_free: checked ? "true" : "" })} />
          Free only
        </label>
      </div>
    </div>
  );
}

function Separator() {
  return <span className="h-4 w-px bg-border" aria-hidden />;
}
