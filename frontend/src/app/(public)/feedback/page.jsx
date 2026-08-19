import { redirect } from "next/navigation";
import FeedbackForm from "@/components/public/feedback-form";
import { getSessionUser } from "@/lib/publicApi";

export const metadata = { title: "Feedback — SkillBridge" };

export default async function FeedbackPage() {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/feedback");

  return (
    <div className="relative overflow-hidden">
      <div
        className="absolute inset-0 -z-10 opacity-[0.4] [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black_40%,transparent_100%)]"
        aria-hidden
      />
      <div className="mx-auto max-w-2xl px-6 py-14">
        <p className="eyebrow inline-flex items-center gap-2 rounded-full border border-primary/30 bg-accent px-3 py-1 text-primary">
          Feedback
        </p>
        <h1 className="display mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Tell us how it&apos;s going.
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Rate your experience and leave a comment — the best ones show up on the homepage.
        </p>

        <div className="mt-8 rounded-2xl border-2 border-foreground/90 bg-card p-6 sm:p-8">
          <FeedbackForm />
        </div>
      </div>
    </div>
  );
}
