import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Check, UserRound } from "lucide-react";
import CourseCurriculum from "@/components/public/course-curriculum";
import CoursePreviewPlayer from "@/components/public/course-preview-player";
import EnrollButton from "@/components/public/enroll-button";
import { categoryColour } from "@/lib/categories";
import { duration, rupees } from "@/lib/format";
import { cn } from "@/lib/utils";
import { getSessionUser, publicGet } from "@/lib/publicApi";

const LEVEL_LABEL = { BEGINNER: "Beginner", INTERMEDIATE: "Intermediate", ADVANCED: "Advanced" };

async function loadCourse(slug) {
  try {
    return await publicGet(`/api/catalog/courses/${slug}/`);
  } catch (err) {
    if (err.status === 404) notFound();
    throw err;
  }
}

async function loadCourseContent(slug) {
  // Best-effort: the gated content endpoint (sections + lesson video URLs,
  // locked appropriately server-side) powers the interactive curriculum
  // player. If it fails for any reason the page still works, just without
  // playable lessons.
  try {
    return await publicGet(`/api/coursecontent/courses/${slug}/content/`);
  } catch {
    return null;
  }
}

async function loadInstructorBio(slug) {
  // CourseDetailSerializer nests InstructorListSerializer, which has no
  // bio field -- fetch the instructor's own detail for it. Best-effort: the
  // page still works with just the headline if this fails.
  try {
    const instructor = await publicGet(`/api/instructors/instructors/${slug}/`);
    return instructor.bio ?? "";
  } catch {
    return "";
  }
}

export default async function CourseDetailPage({ params }) {
  const { slug } = await params;
  const course = await loadCourse(slug);
  const [bio, user, content] = await Promise.all([
    loadInstructorBio(course.instructor.slug),
    getSessionUser(),
    loadCourseContent(slug),
  ]);

  const colour = categoryColour(course.category?.slug);
  const isFree = Number(course.effective_price) === 0;
  const hasDiscount =
    course.discount_price != null && Number(course.discount_price) < Number(course.price);
  const whatYouWillLearn = (course.what_you_will_learn || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <div className={cn("grid grid-cols-1 gap-10", !course.is_enrolled && "lg:grid-cols-[1fr_340px]")}>
        <div className="min-w-0 max-w-3xl">
          <div className="flex items-center gap-2">
            <Link href={`/courses?category=${course.category?.slug}`} className={cn("eyebrow", colour.text)}>
              {course.category?.name}
            </Link>
            <span className="text-muted-foreground">·</span>
            <Badge variant="outline" className="font-normal text-muted-foreground">
              {LEVEL_LABEL[course.level] ?? course.level}
            </Badge>
          </div>

          <h1 className="display mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {course.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground">{course.short_description}</p>

          <div className="mt-6">
            <CoursePreviewPlayer
              previewVideoUrl={course.preview_video_url}
              thumbnail={course.thumbnail}
              title={course.title}
            />
          </div>

          {content?.sections?.length > 0 && (
            <section className="mt-10">
              <h2 className="display text-xl font-semibold text-foreground">Curriculum</h2>
              <p className="tabular mt-1 text-sm text-muted-foreground">
                {course.total_lessons} lessons · {duration(course.duration_minutes)} total
                {!content.has_access && " · preview lessons are unlocked, enroll for the rest"}
              </p>
              <div className="mt-4">
                <CourseCurriculum
                  sections={content.sections}
                  thumbnail={course.thumbnail}
                  enrollmentId={content.enrollment_id}
                />
              </div>
            </section>
          )}

          <section className="mt-10">
            <h2 className="display text-xl font-semibold text-foreground">Description</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {course.description}
            </p>
          </section>

          {whatYouWillLearn.length > 0 && (
            <section className="mt-10">
              <h2 className="display text-xl font-semibold text-foreground">What you&apos;ll learn</h2>
              <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {whatYouWillLearn.map((line, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                    <Check className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    {line}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {course.requirements && (
            <section className="mt-10">
              <h2 className="display text-xl font-semibold text-foreground">Requirements</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {course.requirements}
              </p>
            </section>
          )}

          <section className="mt-10 flex gap-4 rounded-2xl border-2 border-foreground/90 bg-card p-5">
            <div
              className={cn(
                "relative size-24 shrink-0 overflow-hidden rounded-xl sm:size-28",
                categoryColour(course.instructor.slug).soft
              )}
            >
              {course.instructor.avatar ? (
                <Image
                  src={course.instructor.avatar}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="112px"
                />
              ) : (
                <UserRound
                  className={cn(
                    "absolute inset-0 m-auto size-10 opacity-40",
                    categoryColour(course.instructor.slug).text
                  )}
                />
              )}
            </div>
            <div className="min-w-0">
              <p className="eyebrow text-muted-foreground">Instructor</p>
              <Link
                href={`/instructors/${course.instructor.slug}`}
                className="display mt-1 block text-base font-semibold text-foreground hover:underline"
              >
                {course.instructor.full_name}
              </Link>
              <p className="text-sm text-muted-foreground">{course.instructor.headline}</p>
              {bio && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{bio}</p>}
              <Link
                href={`/instructors/${course.instructor.slug}`}
                className="mt-2 inline-block text-xs font-medium text-foreground underline decoration-2 underline-offset-4 hover:opacity-70"
              >
                View profile
              </Link>
            </div>
          </section>
        </div>

        {!course.is_enrolled && (
          <aside className="h-fit lg:sticky lg:top-20">
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-baseline gap-2">
                {isFree ? (
                  <Badge className="bg-foreground text-background">Free</Badge>
                ) : (
                  <>
                    <span className="tabular text-2xl font-semibold text-foreground">
                      {rupees(course.effective_price)}
                    </span>
                    {hasDiscount && (
                      <span className="tabular text-sm text-muted-foreground line-through">
                        {rupees(course.price)}
                      </span>
                    )}
                  </>
                )}
              </div>

              <div className="mt-4">
                <EnrollButton
                  course={{
                    slug: course.slug,
                    title: course.title,
                    thumbnail: course.thumbnail,
                    effective_price: course.effective_price,
                  }}
                  isSignedIn={Boolean(user)}
                  isEnrolled={course.is_enrolled}
                  isFree={isFree}
                />
              </div>

              <dl className="mt-5 flex flex-col gap-2 border-t border-border pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Lessons</dt>
                  <dd className="tabular text-foreground">{course.total_lessons}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Duration</dt>
                  <dd className="tabular text-foreground">{duration(course.duration_minutes)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Level</dt>
                  <dd className="text-foreground">{LEVEL_LABEL[course.level] ?? course.level}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Language</dt>
                  <dd className="text-foreground">{course.language}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Enrolled</dt>
                  <dd className="tabular text-foreground">{course.enrolled_count}</dd>
                </div>
              </dl>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
