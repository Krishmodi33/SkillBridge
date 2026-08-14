"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/public/empty-state";
import { useCart } from "@/components/public/cart-provider";
import { payForCourse } from "@/lib/checkout";
import { rupees } from "@/lib/format";

export default function CartPage() {
  const router = useRouter();
  const cart = useCart();
  const [payingSlug, setPayingSlug] = useState(null);
  const [payingAll, setPayingAll] = useState(false);

  const total = cart.items.reduce((sum, item) => sum + Number(item.price || 0), 0);
  const busy = Boolean(payingSlug) || payingAll;

  async function payOne(item) {
    setPayingSlug(item.slug);
    try {
      const result = await payForCourse(item);
      cart.remove(item.slug);
      toast.success(
        result.devMode
          ? `${item.title} unlocked (dev mode -- no Razorpay keys configured).`
          : `${item.title} unlocked.`
      );
      return true;
    } catch (err) {
      toast.error(`${item.title}: ${err.message || "Payment failed."}`);
      return false;
    } finally {
      setPayingSlug(null);
    }
  }

  async function payAll() {
    setPayingAll(true);
    let succeeded = 0;
    // Sequential on purpose: each course still goes through its own
    // single-item Razorpay order (see the plan -- there's no combined
    // multi-item order on the backend), so paying "for all" just means
    // running that flow once per item rather than in parallel.
    for (const item of [...cart.items]) {
      if (await payOne(item)) succeeded += 1;
    }
    setPayingAll(false);
    if (succeeded > 0) {
      router.push("/my-courses");
    }
  }

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-14">
        <h1 className="display text-3xl font-semibold tracking-tight text-foreground">Cart</h1>
        <EmptyState
          title="Your cart is empty — browse courses and add a few."
          action={
            <Button nativeButton={false} render={<Link href="/courses" />}>
              Browse courses
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-14">
      <h1 className="display text-3xl font-semibold tracking-tight text-foreground">Cart</h1>
      <p className="tabular mt-1 text-sm text-muted-foreground">
        {cart.items.length} course{cart.items.length === 1 ? "" : "s"}
      </p>

      <ul className="mt-8 flex flex-col gap-3">
        {cart.items.map((item) => (
          <li
            key={item.slug}
            className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 sm:flex-row sm:items-center"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                {item.thumbnail ? (
                  <Image src={item.thumbnail} alt="" fill className="object-cover" sizes="56px" />
                ) : (
                  <BookOpen className="absolute inset-0 m-auto size-5 text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/courses/${item.slug}`} className="truncate text-sm font-medium text-foreground hover:underline">
                  {item.title}
                </Link>
                <p className="tabular text-sm text-muted-foreground">{rupees(item.price)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => payOne(item)}
                className="flex-1 sm:flex-none"
              >
                {payingSlug === item.slug ? "Paying…" : "Buy now"}
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                disabled={busy}
                onClick={() => cart.remove(item.slug)}
                aria-label={`Remove ${item.title}`}
              >
                <X className="size-4" />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div>
          <p className="text-sm text-muted-foreground">Total</p>
          <p className="tabular text-xl font-semibold text-foreground">{rupees(total)}</p>
        </div>
        <Button onClick={payAll} disabled={busy}>
          {payingAll ? "Processing…" : "Pay for all"}
        </Button>
      </div>
    </div>
  );
}
