"use client";

import { useRouter } from "next/navigation";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

/** Flattens the page range into first, last, and a window around the
 * current page, with ellipsis markers for the gaps. */
function buildItems(page, count) {
  const pages = [...new Set([1, count, page - 1, page, page + 1])]
    .filter((p) => p >= 1 && p <= count)
    .sort((a, b) => a - b);

  const items = [];
  let prev = 0;
  for (const p of pages) {
    if (p - prev > 1) items.push({ type: "ellipsis", key: `e${p}` });
    items.push({ type: "page", key: `p${p}`, page: p });
    prev = p;
  }
  return items;
}

function buildHref(basePath, extraParams, page) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(extraParams || {})) {
    if (key === "page") continue;
    if (Array.isArray(value)) value.forEach((v) => qs.append(key, v));
    else if (value) qs.set(key, value);
  }
  if (page > 1) qs.set("page", String(page));
  const s = qs.toString();
  return s ? `${basePath}?${s}` : basePath;
}

/**
 * Numbered pagination for public listing pages. Takes plain, serializable
 * props (basePath + extraParams) instead of a callback -- a Server
 * Component page can't hand a function down to this Client Component, only
 * plain data, so the href is built in here instead of by the caller.
 */
export default function CoursePagination({ page, pageCount, basePath, extraParams }) {
  const router = useRouter();
  if (pageCount <= 1) return null;

  const href = (p) => buildHref(basePath, extraParams, p);
  const go = (e, p) => {
    e.preventDefault();
    if (p !== page) router.push(href(p));
  };

  return (
    <Pagination className="mx-0 w-auto justify-center">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={href(Math.max(1, page - 1))}
            onClick={(e) => go(e, Math.max(1, page - 1))}
            className={page === 1 ? "pointer-events-none opacity-40" : undefined}
          />
        </PaginationItem>
        {buildItems(page, pageCount).map((item) =>
          item.type === "ellipsis" ? (
            <PaginationItem key={item.key}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={item.key}>
              <PaginationLink href={href(item.page)} isActive={item.page === page} onClick={(e) => go(e, item.page)}>
                {item.page}
              </PaginationLink>
            </PaginationItem>
          )
        )}
        <PaginationItem>
          <PaginationNext
            href={href(Math.min(pageCount, page + 1))}
            onClick={(e) => go(e, Math.min(pageCount, page + 1))}
            className={page === pageCount ? "pointer-events-none opacity-40" : undefined}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
