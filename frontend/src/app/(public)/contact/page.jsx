import { redirect } from "next/navigation";
import ContactForm from "@/components/public/contact-form";
import { getSessionUser } from "@/lib/publicApi";

export const metadata = { title: "Contact — SkillBridge" };

export default async function ContactPage() {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/contact");

  return (
    <div className="mx-auto max-w-2xl px-6 py-14">
      <p className="eyebrow text-muted-foreground">Contact</p>
      <h1 className="display mt-2 text-3xl font-semibold tracking-tight text-foreground">Get in touch</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Questions about a course, an instructor application, or something else — send it here.
      </p>

      <ContactForm user={user} />
    </div>
  );
}
