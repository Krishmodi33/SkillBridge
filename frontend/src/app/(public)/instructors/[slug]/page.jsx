import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Globe } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import CourseCard from "@/components/public/course-card";
import EmptyState from "@/components/public/empty-state";
import { publicGet } from "@/lib/publicApi";

function initials(name) {
  if (!name) return "?";
  return name.slice(0, 2).toUpperCase();
}

async function loadInstructor(slug) {
  try {
    return await publicGet(`/api/instructors/instructors/${slug}/`);
  } catch (err) {
    if (err.status === 404) notFound();
    throw err;
  }
}

export default async function InstructorDetailPage({ params }) {
  const { slug } = await params;
  const instructor = await loadInstructor(slug);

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
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <Avatar size="lg" className="size-20">
          <AvatarImage src={instructor.avatar || undefined} />
          <AvatarFallback className="text-lg">{initials(instructor.full_name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h1 className="display text-2xl font-semibold text-foreground">{instructor.full_name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{instructor.headline}</p>
          <p className="tabular mt-2 text-sm text-muted-foreground">
            {instructor.course_count} courses · {instructor.student_count} students ·{" "}
            {instructor.years_of_experience}y experience
          </p>
        </div>
      </div>

      {instructor.bio && (
        <p className="mt-6 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
          {instructor.bio}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {instructor.expertise_list?.map((skill) => (
          <Badge key={skill} variant="outline" className="font-normal text-muted-foreground">
            {skill}
          </Badge>
        ))}
        {socials.length > 0 && (
          <div className="flex items-center gap-4">
            {socials.map((social) => (
              <Link
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              >
                <social.icon className="size-3.5" />
                {social.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      <section className="mt-12">
        <h2 className="display text-xl font-semibold text-foreground">Courses</h2>
        {instructor.courses?.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
