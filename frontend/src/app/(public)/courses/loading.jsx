import { Skeleton } from "@/components/ui/skeleton";
import CourseCardSkeleton from "@/components/public/course-card-skeleton";

export default function CoursesLoading() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <Skeleton className="h-9 w-40" />
      <Skeleton className="mt-2 h-4 w-24" />
      <Skeleton className="mt-6 h-40 w-full rounded-xl" />
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <CourseCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
