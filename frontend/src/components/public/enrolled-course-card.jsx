import Image from "next/image";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const STATUS_LABEL = {
  PENDING: "Payment pending",
  ACTIVE: "In progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export default function EnrolledCourseCard({ enrollment }) {
  const inProgress = enrollment.status === "ACTIVE" || enrollment.status === "COMPLETED";

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border-2 border-foreground/90 bg-card">
      <Link href={`/courses/${enrollment.course_slug}`} className="relative aspect-video w-full bg-muted">
        {enrollment.course_thumbnail ? (
          <Image
            src={enrollment.course_thumbnail}
            alt=""
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 90vw"
          />
        ) : (
          <BookOpen className="absolute inset-0 m-auto size-8 text-muted-foreground" />
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <Badge variant="outline" className="w-fit font-normal text-muted-foreground">
          {STATUS_LABEL[enrollment.status] ?? enrollment.status}
        </Badge>
        <Link
          href={`/courses/${enrollment.course_slug}`}
          className="display line-clamp-2 text-base font-semibold text-foreground hover:underline"
        >
          {enrollment.course_title}
        </Link>
        <p className="truncate text-xs text-muted-foreground">{enrollment.instructor_name}</p>

        {inProgress && (
          <div className="mt-1 flex flex-col gap-1">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-foreground transition-[width]"
                style={{ width: `${Math.min(100, Math.max(0, enrollment.progress_percent ?? 0))}%` }}
              />
            </div>
            <span className="tabular text-xs text-muted-foreground">
              {enrollment.completed_lessons}/{enrollment.total_lessons} lessons
            </span>
          </div>
        )}

        <div className="mt-auto pt-2">
          {inProgress ? (
            <Button size="sm" className="w-full justify-center" nativeButton={false} render={<Link href={`/courses/${enrollment.course_slug}`} />}>
              Continue learning
            </Button>
          ) : enrollment.status === "PENDING" ? (
            <Button
              size="sm"
              variant="outline"
              className="w-full justify-center"
              nativeButton={false}
              render={<Link href={`/checkout/${enrollment.course_slug}`} />}
            >
              Complete payment
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
