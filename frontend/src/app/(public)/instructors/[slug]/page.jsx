import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, ExternalLink, Globe, Sparkles, UserRound, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import CourseCard from "@/components/public/course-card";
import EmptyState from "@/components/public/empty-state";
import { categoryColour } from "@/lib/categories";
import { cn } from "@/lib/utils";
import { publicGet } from "@/lib/publicApi";

async function loadInstructor(slug) {
  try {
    return await publicGet(`/api/instructors/instructors/${slug}/`);
  } catch (err) {
    if (err.status === 404) notFound();
    throw err;
  }
}

const STATS = [
  { key: "course_count", icon: BookOpen, label: (n) => (n === 1 ? "course" : "courses") },
  { key: "student_count", icon: Users, label: (n) => (n === 1 ? "student" : "students") },
  { key: "years_of_experience", icon: Sparkles, label: () => "years experience" },
];

export default async function InstructorDetailPage({ params }) {
  const { slug } = await params;
  const instructor = await loadInstructor(slug);
  const colour = categoryColour(instructor.slug);

  // lucide-react ships no brand/social icons in this version -- a generic
  // external-link icon + text label instead of a fabricated LinkedIn/Twitter
  // mark.
  const socials = [
    { href: instructor.website_url, icon: Globe, label: "Website" },
    { href: instructor.linkedin_url, icon: ExternalLink, label: "LinkedIn" },
    { href: instructor.twitter_url, icon: ExternalLink, label: "Twitter" },
  ].filter((s) => s.href);

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <div
          className={cn(
            "relative size-36 shrink-0 overflow-hidden rounded-3xl border-2 border-foreground/90 sm:size-48",
            colour.soft
          )}
        >
          {instructor.avatar ? (
            <Image
              src={instructor.avatar}
              alt=""
              fill
              className="object-cover"
              sizes="192px"
              priority
            />
          ) : (
            <UserRound className={cn("absolute inset-0 m-auto size-16 opacity-40", colour.text)} />
          )}
        </div>

        <div className="min-w-0 pt-1">
          <h1 className="display text-2xl font-bold text-foreground sm:text-3xl">{instructor.full_name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{instructor.headline}</p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {STATS.map(({ key, icon: Icon, label }) => (
              <div
                key={key}
                className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5"
              >
                <Icon className={cn("size-3.5", colour.text)} />
                <span className="tabular text-xs font-medium text-foreground">
                  {instructor[key]} <span className="text-muted-foreground">{label(instructor[key])}</span>
                </span>
              </div>
            ))}
          </div>

          {instructor.bio && (
            <p className="mt-5 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {instructor.bio}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {instructor.expertise_list?.map((skill) => (
              <Badge key={skill} variant="outline" className={cn("font-normal", colour.text)}>
                {skill}
              </Badge>
            ))}
            {socials.map((social) => (
              <Link
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
              >
                <social.icon className="size-3.5" />
                {social.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-14 border-t border-border pt-10">
        <p className="eyebrow text-primary">Curriculum</p>
        <h2 className="display mt-2 text-2xl font-bold text-foreground sm:text-3xl">
          Courses by {instructor.full_name.split(" ")[0]}
        </h2>
        {instructor.courses?.length > 0 ? (
          <div className="animate-in fade-in slide-in-from-bottom-2 mt-6 grid grid-cols-1 gap-4 duration-700 sm:grid-cols-2 lg:grid-cols-3">
            {instructor.courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <EmptyState title="No published courses yet." />
        )}
      </section>
    </div>
  );
}
