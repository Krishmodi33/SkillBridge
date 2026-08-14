"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { payForCourse } from "@/lib/checkout";
import { rupees } from "@/lib/format";

export default function CheckoutPanel({ course }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handlePay() {
    setBusy(true);
    try {
      const result = await payForCourse(course);
      toast.success(
        result.devMode
          ? `${course.title} unlocked (dev mode -- no Razorpay keys configured).`
          : `${course.title} unlocked.`
      );
      // /learn/<slug> (a real lesson player) doesn't exist yet -- land back
      // on the course page, which now shows the purchased state.
      router.push(`/courses/${course.slug}`);
      router.refresh();
    } catch (err) {
      toast.error(err.message || "Payment failed.");
      setBusy(false);
    }
  }

  return (
    <Button className="w-full justify-center" onClick={handlePay} disabled={busy}>
      {busy ? "Processing…" : `Pay ${rupees(course.price)}`}
    </Button>
  );
}
