import Image from "next/image";
import Link from "next/link";
import { BookOpen, Sparkles, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { categoryColour } from "@/lib/categories";
import { cn } from "@/lib/utils";

/**
 * Photo-forward instructor card -- a big square portrait (the same
 * image-top treatment as CourseCard's thumbnail) instead of a small
 * avatar circle, since a name and a thumbnail-sized headshot is what
 * actually reads as "who's teaching this" at a glance. Used identically
 * on /instructors, the home page spotlight, and anywhere else an
 * instructor gets a full card instead of an inline byline.
 */
export default function InstructorCard({ instructor }) {
  const colour = categoryColour(instructor.slug);

  return (
    <Link
      href={`/instructors/${instructor.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border-2 border-foreground/90 bg-card transition-all duration-200 hover:-translate-y-1 active:scale-[0.99]"
    >
      <div className={cn("relative aspect-square w-full overflow-hidden", colour.soft)}>
        {instructor.avatar ? (
          <Image
            src={instructor.avatar}
            alt=""
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 90vw"
          />
        ) : (
          <UserRound className={cn("absolute inset-0 m-auto size-16 opacity-40", colour.text)} />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="display text-lg font-semibold text-foreground">{instructor.full_name}</p>
        <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">{instructor.headline}</p>

        {instructor.expertise_list?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {instructor.expertise_list.slice(0, 2).map((skill) => (
              <Badge key={skill} variant="outline" className={cn("font-normal", colour.text)}>
                {skill}
              </Badge>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center gap-4 border-t border-border pt-3 text-xs text-muted-foreground">
          <span className="tabular flex items-center gap-1.5">
            <BookOpen className="size-3.5" />
            {instructor.course_count} {instructor.course_count === 1 ? "course" : "courses"}
          </span>
          <span className="tabular flex items-center gap-1.5">
            <Sparkles className="size-3.5" />
            {instructor.years_of_experience}y exp
          </span>
        </div>
      </div>
    </Link>
  );
}
