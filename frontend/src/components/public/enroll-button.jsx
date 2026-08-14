"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { enrollInCourse } from "@/lib/publicClient";
import { useCart } from "./cart-provider";

/**
 * The enroll-card states from the brief. Receives everything it needs as
 * props (server-computed) rather than reading auth via a hook. `course` is
 * only used to populate a cart line item if "Add to cart" is shown.
 */
export default function EnrollButton({ course, isSignedIn, isEnrolled, isFree }) {
  const router = useRouter();
  const cart = useCart();
  const [busy, setBusy] = useState(false);
  const slug = course.slug;

  if (!isSignedIn) {
    return (
      <Button className="w-full justify-center" nativeButton={false} render={<Link href={`/sign-in?next=/courses/${slug}`} />}>
        Sign in to Enroll
      </Button>
    );
  }

  if (isEnrolled) {
    return (
      <Button className="w-full justify-center" nativeButton={false} render={<Link href={`/courses/${slug}`} />}>
        Continue learning
      </Button>
    );
  }

  if (!isFree) {
    const inCart = cart.has(slug);
    return (
      <div className="flex flex-col gap-2">
        <Button className="w-full justify-center" nativeButton={false} render={<Link href={`/checkout/${slug}`} />}>
          Buy now
        </Button>
        <Button
          variant="outline"
          className="w-full justify-center"
          disabled={inCart}
          onClick={() => {
            cart.add(course);
            toast.success(`${course.title} added to cart.`);
          }}
        >
          <ShoppingCart data-icon="inline-start" className="size-4" />
          {inCart ? "In cart" : "Add to cart"}
        </Button>
      </div>
    );
  }

  async function handleEnroll() {
    setBusy(true);
    try {
      await enrollInCourse(slug);
      // /learn/<slug> (a real lesson player) doesn't exist yet -- land back
      // on the course page, which now shows the enrolled state.
      router.push(`/courses/${slug}`);
      router.refresh();
    } catch (err) {
      toast.error(err.message || "Couldn't enroll you in this course.");
      setBusy(false);
    }
  }

  return (
    <Button className="w-full justify-center" onClick={handleEnroll} disabled={busy}>
      {busy ? "Enrolling…" : "Enroll for free"}
    </Button>
  );
}
