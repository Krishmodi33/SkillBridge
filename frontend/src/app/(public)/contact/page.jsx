import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BookOpen, GraduationCap } from "lucide-react";
import ContactForm from "@/components/public/contact-form";
import { getSessionUser } from "@/lib/publicApi";

export const metadata = { title: "Contact — SkillBridge" };

const QUICK_LINKS = [
  {
    href: "/courses",
    icon: BookOpen,
    label: "Browse courses",
    body: "Find something to enroll in without waiting on a reply.",
  },
  {
    href: "/instructors",
    icon: GraduationCap,
    label: "Meet the instructors",
    body: "See who's teaching before you ask about a course.",
  },
];

export default async function ContactPage() {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/contact");

  return (
    <div className="relative overflow-hidden">
      <div
        className="absolute inset-0 -z-10 opacity-[0.4] [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black_40%,transparent_100%)]"
        aria-hidden
      />
      <div className="mx-auto max-w-5xl px-6 py-14">
        <p className="eyebrow inline-flex items-center gap-2 rounded-full border border-primary/30 bg-accent px-3 py-1 text-primary">
          Contact
        </p>
        <h1 className="display mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Get in touch.
        </h1>
        <p className="mt-3 max-w-lg text-base text-muted-foreground">
          Questions about a course, an instructor application, or something else — send it here and
          it goes straight to our inbox.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
          <div className="rounded-2xl border-2 border-foreground/90 bg-card p-6 sm:p-8">
            <ContactForm user={user} />
          </div>

          <div className="flex flex-col gap-4">
            {QUICK_LINKS.map(({ href, icon: Icon, label, body }) => (
              <Link
                key={href}
                href={href}
                className="group rounded-2xl border-2 border-foreground/90 bg-card p-6 transition-all duration-200 hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-transform duration-300 group-hover:scale-105">
                    <Icon className="size-5" />
                  </div>
                  <ArrowRight className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5" />
                </div>
                <h3 className="display mt-4 text-sm font-semibold text-foreground">{label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{body}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
