import Image from "next/image";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { categoryColour } from "@/lib/categories";
import { duration, rupees } from "@/lib/format";
import { cn } from "@/lib/utils";

const LEVEL_LABEL = { BEGINNER: "Beginner", INTERMEDIATE: "Intermediate", ADVANCED: "Advanced" };

export default function CourseCard({ course }) {
  const colour = categoryColour(course.category_slug);
  const isFree = Number(course.effective_price) === 0;

  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border-2 border-foreground/90 bg-card transition-all duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.99]"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        {course.thumbnail ? (
          <Image
            src={course.thumbnail}
            alt=""
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 90vw"
          />
        ) : (
          <BookOpen className="absolute inset-0 m-auto size-8 text-muted-foreground" />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className={cn("eyebrow", colour.text)}>{course.category_name}</p>
        <h3 className="display line-clamp-2 text-base font-semibold text-foreground">{course.title}</h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">{course.short_description}</p>

        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="font-normal text-muted-foreground">
              {LEVEL_LABEL[course.level] ?? course.level}
            </Badge>
            <span className="tabular text-xs text-muted-foreground">{duration(course.duration_minutes)}</span>
          </div>
          {isFree ? (
            <Badge className="bg-primary text-primary-foreground">Free</Badge>
          ) : (
            <span className="tabular text-sm font-semibold text-foreground">{rupees(course.effective_price)}</span>
          )}
        </div>

        <p className="truncate text-xs text-muted-foreground">{course.instructor_name}</p>
      </div>
    </Link>
  );
}
