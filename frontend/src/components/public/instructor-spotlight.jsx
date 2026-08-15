import Link from "next/link";
import InstructorCard from "@/components/public/instructor-card";

export default function InstructorSpotlight({ instructors }) {
  if (instructors.length === 0) return null;

  return (
    <section className="border-t border-border py-14">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="eyebrow text-primary">Meet the instructors</p>
            <h2 className="display mt-2 text-2xl font-bold text-foreground sm:text-3xl">
              Learn from people doing the work.
            </h2>
          </div>
          <Link
            href="/instructors"
            className="hidden shrink-0 text-sm font-medium text-foreground underline decoration-2 underline-offset-4 hover:opacity-70 sm:block"
          >
            View all instructors
          </Link>
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-2 mt-8 grid grid-cols-1 gap-4 duration-700 sm:grid-cols-2 lg:grid-cols-4">
          {instructors.map((instructor) => (
            <InstructorCard key={instructor.slug} instructor={instructor} />
          ))}
        </div>

        <Link
          href="/instructors"
          className="mt-6 block text-center text-sm font-medium text-foreground underline decoration-2 underline-offset-4 hover:opacity-70 sm:hidden"
        >
          View all instructors
        </Link>
      </div>
    </section>
  );
}
