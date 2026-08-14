"use client";

import { createOrder, verifyPayment } from "./publicClient";

let scriptPromise = null;

/** Idempotent <script> injection for the Razorpay checkout widget --
 * cached so multiple calls (e.g. paying for several cart items in a row)
 * only ever load it once. */
export function loadRazorpayScript() {
  if (typeof window === "undefined") return Promise.reject(new Error("Not in a browser."));
  if (window.Razorpay) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Could not load the Razorpay checkout script."));
    };
    document.body.appendChild(script);
  });
  return scriptPromise;
}

/**
 * Runs the full pay-for-one-course flow: open (or reuse) a gateway order,
 * then either the real Razorpay widget or -- when no gateway credentials
 * are configured in this environment -- the same dev-mode completion the
 * backend already ships for exactly this case (see gateway.py: a fake
 * order id and a signature check that auto-passes with no secret set).
 * Resolves with { devMode, ...verifyResponse } on success, throws on
 * failure or cancellation.
 */
export async function payForCourse(course) {
  const order = await createOrder(course.slug);

  if (!order.key_id) {
    // razorpay_signature is a required, non-blank CharField on the backend
    // (VerifyPaymentSerializer) -- verify_signature() only auto-passes an
    // *unset* secret, it still needs a non-empty string to compare against.
    const result = await verifyPayment({
      orderId: order.order_id,
      paymentId: `dev_${Date.now()}`,
      signature: "dev-mode-no-signature",
      method: "DEV",
    });
    return { devMode: true, ...result };
  }

  await loadRazorpayScript();

  return new Promise((resolve, reject) => {
    const rz = new window.Razorpay({
      key: order.key_id,
      amount: Math.round(Number(order.amount) * 100),
      currency: order.currency,
      name: "SkillBridge",
      description: order.course_title,
      order_id: order.order_id,
      theme: { color: "#18181b" },
      handler: async (response) => {
        try {
          const result = await verifyPayment({
            orderId: response.razorpay_order_id,
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature,
          });
          resolve({ devMode: false, ...result });
        } catch (err) {
          reject(err);
        }
      },
      modal: {
        ondismiss: () => reject(new Error("Payment cancelled.")),
      },
    });
    rz.on("payment.failed", (resp) => {
      reject(new Error(resp.error?.description || "Payment failed."));
    });
    rz.open();
  });
}
