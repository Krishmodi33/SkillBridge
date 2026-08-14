import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/public/empty-state";
import EnrolledCourseCard from "@/components/public/enrolled-course-card";
import ErrorState from "@/components/public/error-state";
import { getSessionUser, publicGet } from "@/lib/publicApi";

export default async function MyCoursesPage() {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/my-courses");

  let enrollments = [];
  let error = null;
  try {
    const data = await publicGet("/api/enrollments/enrollments/my/?page_size=60");
    enrollments = data.results ?? data ?? [];
  } catch (err) {
    error = err;
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <h1 className="display text-3xl font-semibold tracking-tight text-foreground">My courses</h1>
      <p className="tabular mt-1 text-sm text-muted-foreground">{enrollments.length} enrolled</p>

      {error ? (
        <ErrorState title="Couldn't load your courses." error={error} />
      ) : enrollments.length === 0 ? (
        <EmptyState
          title="You haven't enrolled in anything yet — browse courses to get started."
          action={
            <Button nativeButton={false} render={<Link href="/courses" />}>
              Browse courses
            </Button>
          }
        />
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((enrollment) => (
            <EnrolledCourseCard key={enrollment.id} enrollment={enrollment} />
          ))}
        </div>
      )}
    </div>
  );
}
