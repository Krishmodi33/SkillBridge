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

/** Flattens the page range into a linear list of page numbers + ellipsis
 * markers: first, last, and a window around the current page. */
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

/** Shared numbered pagination for every admin resource table -- replaces
 * MUI's <Pagination>. Navigation is a plain `?page=` query param, same as
 * before, so the server page component stays the source of truth. */
export default function ResourcePagination({ page, pageCount, basePath }) {
  const router = useRouter();
  if (pageCount <= 1) return null;

  const href = (p) => `${basePath}?page=${p}`;
  const go = (e, p) => {
    e.preventDefault();
    if (p !== page) router.push(href(p));
  };

  return (
    <Pagination className="mx-0 w-auto justify-end">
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
