import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { BookOpen } from "lucide-react";
import CheckoutPanel from "@/components/public/checkout-panel";
import { rupees } from "@/lib/format";
import { getSessionUser, publicGet } from "@/lib/publicApi";

async function loadCourse(slug) {
  try {
    return await publicGet(`/api/catalog/courses/${slug}/`);
  } catch (err) {
    if (err.status === 404) notFound();
    throw err;
  }
}

export default async function CheckoutPage({ params }) {
  const { slug } = await params;
  const [course, user] = await Promise.all([loadCourse(slug), getSessionUser()]);

  if (!user) redirect(`/sign-in?next=/checkout/${slug}`);
  if (course.is_enrolled) redirect(`/courses/${slug}`);
  if (Number(course.effective_price) === 0) redirect(`/courses/${slug}`);

  return (
    <div className="mx-auto max-w-md px-6 py-14">
      <h1 className="display text-2xl font-semibold tracking-tight text-foreground">Checkout</h1>
      <p className="mt-1 text-sm text-muted-foreground">Review your order before paying.</p>

      <div className="mt-8 rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-3">
          <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
            {course.thumbnail ? (
              <Image src={course.thumbnail} alt="" fill className="object-cover" sizes="64px" />
            ) : (
              <BookOpen className="absolute inset-0 m-auto size-6 text-muted-foreground" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">{course.title}</p>
            <p className="truncate text-xs text-muted-foreground">{course.instructor?.full_name}</p>
          </div>
        </div>

        <dl className="mt-5 flex items-center justify-between border-t border-border pt-4 text-sm">
          <dt className="text-muted-foreground">Total</dt>
          <dd className="tabular text-lg font-semibold text-foreground">{rupees(course.effective_price)}</dd>
        </dl>

        <div className="mt-5">
          <CheckoutPanel
            course={{
              slug: course.slug,
              title: course.title,
              thumbnail: course.thumbnail,
              price: course.effective_price,
            }}
          />
        </div>
      </div>
    </div>
  );
}
