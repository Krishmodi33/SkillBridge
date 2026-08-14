import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import CoursePagination from "@/components/public/pagination";
import EmptyState from "@/components/public/empty-state";
import ErrorState from "@/components/public/error-state";
import { publicGet } from "@/lib/publicApi";

const PAGE_SIZE = 12;

function initials(name) {
  if (!name) return "?";
  return name.slice(0, 2).toUpperCase();
}

export default async function InstructorsPage({ searchParams }) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;

  let data = null;
  let error = null;
  try {
    data = await publicGet(`/api/instructors/instructors/?page=${page}&page_size=${PAGE_SIZE}`);
  } catch (err) {
    error = err;
  }

  const pageCount = data ? Math.max(1, Math.ceil((data.count ?? 0) / PAGE_SIZE)) : 1;

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <h1 className="display text-3xl font-semibold tracking-tight text-foreground">Instructors</h1>
      <p className="tabular mt-1 text-sm text-muted-foreground">{data?.count ?? 0} instructors</p>

      {error ? (
        <ErrorState title="Couldn't load instructors." error={error} />
      ) : data.results.length === 0 ? (
        <EmptyState title="No instructors are published yet." />
      ) : (
        <>
          <div className="animate-in fade-in slide-in-from-bottom-2 mt-8 grid grid-cols-1 gap-4 duration-700 sm:grid-cols-2 lg:grid-cols-3">
            {data.results.map((instructor) => (
              <Link
                key={instructor.slug}
                href={`/instructors/${instructor.slug}`}
                className="group flex flex-col gap-3 rounded-2xl border-2 border-foreground/90 bg-card p-5 transition-all duration-200 hover:-translate-y-1 active:scale-[0.99]"
              >
                <div className="flex items-center gap-3">
                  <Avatar size="lg" className="transition-transform duration-300 group-hover:scale-105">
                    <AvatarImage src={instructor.avatar || undefined} />
                    <AvatarFallback>{initials(instructor.full_name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="display truncate text-base font-semibold text-foreground">
                      {instructor.full_name}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">{instructor.headline}</p>
                  </div>
                </div>

                {instructor.expertise_list?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {instructor.expertise_list.slice(0, 3).map((skill) => (
                      <Badge key={skill} variant="outline" className="font-normal text-muted-foreground">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                )}

                <p className="tabular mt-auto text-xs text-muted-foreground">
                  {instructor.course_count} courses · {instructor.years_of_experience}y experience
                </p>
              </Link>
            ))}
          </div>
          <div className="mt-10">
            <CoursePagination page={page} pageCount={pageCount} basePath="/instructors" />
          </div>
        </>
      )}
    </div>
  );
}
