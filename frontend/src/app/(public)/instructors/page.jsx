import InstructorCard from "@/components/public/instructor-card";
import CoursePagination from "@/components/public/pagination";
import EmptyState from "@/components/public/empty-state";
import ErrorState from "@/components/public/error-state";
import { publicGet } from "@/lib/publicApi";

const PAGE_SIZE = 12;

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
      <p className="eyebrow text-primary">Our team</p>
      <h1 className="display mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Instructors
      </h1>
      <p className="tabular mt-2 text-sm text-muted-foreground">{data?.count ?? 0} instructors</p>

      {error ? (
        <ErrorState title="Couldn't load instructors." error={error} />
      ) : data.results.length === 0 ? (
        <EmptyState title="No instructors are published yet." />
      ) : (
        <>
          <div className="animate-in fade-in slide-in-from-bottom-2 mt-8 grid grid-cols-1 gap-4 duration-700 sm:grid-cols-2 lg:grid-cols-4">
            {data.results.map((instructor) => (
              <InstructorCard key={instructor.slug} instructor={instructor} />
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
