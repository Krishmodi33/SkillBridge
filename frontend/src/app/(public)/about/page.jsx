export const metadata = { title: "About — SkillBridge" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-14">
      <p className="eyebrow text-muted-foreground">About</p>
      <h1 className="display mt-2 text-3xl font-semibold tracking-tight text-foreground">
        Courses taught by people who do the work.
      </h1>

      <div className="mt-8 flex flex-col gap-6 text-sm leading-relaxed text-muted-foreground">
        <p>
          SkillBridge is a catalog of paid and free courses, organized by category and taught by
          working instructors rather than professional presenters. Every course is broken into
          sections and lessons — video, article, PDF, or quiz — so you can see exactly what a
          course covers before you enroll, and a preview lesson or two before you pay for anything.
        </p>
        <p>
          Instructors set their own curriculum, pricing, and pace. Progress is tracked per lesson,
          so picking a course back up after a break puts you where you left off rather than back
          at the start.
        </p>
        <p>
          There&apos;s no subscription tier and no bundling — you pay for the course you want, or
          take the free ones. New courses get added as instructors publish them; browse by{" "}
          category if you know roughly what you want, or search if you know the course.
        </p>
      </div>
    </div>
  );
}
