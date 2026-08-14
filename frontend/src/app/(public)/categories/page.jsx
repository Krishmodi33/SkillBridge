import Image from "next/image";
import Link from "next/link";
import { Tag } from "lucide-react";
import CoursePagination from "@/components/public/pagination";
import EmptyState from "@/components/public/empty-state";
import ErrorState from "@/components/public/error-state";
import { categoryColour } from "@/lib/categories";
import { publicGet } from "@/lib/publicApi";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 12;

export default async function CategoriesPage({ searchParams }) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;

  let data = null;
  let error = null;
  try {
    data = await publicGet(`/api/catalog/categories/?page=${page}&page_size=${PAGE_SIZE}`);
  } catch (err) {
    error = err;
  }

  const pageCount = data ? Math.max(1, Math.ceil((data.count ?? 0) / PAGE_SIZE)) : 1;

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <h1 className="display text-3xl font-semibold tracking-tight text-foreground">Categories</h1>
      <p className="tabular mt-1 text-sm text-muted-foreground">{data?.count ?? 0} categories</p>

      {error ? (
        <ErrorState title="Couldn't load categories." error={error} />
      ) : data.results.length === 0 ? (
        <EmptyState title="No categories are published yet." />
      ) : (
        <>
          <div className="animate-in fade-in slide-in-from-bottom-2 mt-8 grid grid-cols-1 gap-4 duration-700 sm:grid-cols-2 lg:grid-cols-3">
            {data.results.map((category) => {
              const colour = categoryColour(category.slug);
              return (
                <Link
                  key={category.slug}
                  href={`/courses?category=${category.slug}`}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border-2 border-foreground/90 bg-card transition-all duration-200 hover:-translate-y-1 active:scale-[0.99]"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
                    {category.image ? (
                      <Image
                        src={category.image}
                        alt=""
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 90vw"
                      />
                    ) : (
                      <Tag className="absolute inset-0 m-auto size-8 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-1.5 p-4">
                    <div className="flex items-center gap-2">
                      <span className={cn("size-2 rounded-full", colour.spine)} aria-hidden />
                      <h3 className="display text-base font-semibold text-foreground">{category.name}</h3>
                    </div>
                    {category.description && (
                      <p className="line-clamp-2 text-sm text-muted-foreground">{category.description}</p>
                    )}
                    <p className="tabular mt-auto pt-2 text-xs text-muted-foreground">
                      {category.course_count} courses
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
          <div className="mt-10">
            <CoursePagination page={page} pageCount={pageCount} basePath="/categories" />
          </div>
        </>
      )}
    </div>
  );
}
