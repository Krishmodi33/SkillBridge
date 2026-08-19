"use client";

// Client-side counterpart to lib/publicApi.js, parallel to how the admin
// app's lib/adminClient.js relates to its lib/adminApi.js: Client Components
// can't hold the httpOnly bearer token, so they call this same-origin proxy
// (src/app/api/public-data/[...path]/route.js) instead, which attaches it
// server-side when the visitor is signed in.

function toProxyPath(djangoPath) {
  // "/api/enrollments/enrollments/" -> "enrollments/enrollments"
  // "/api/catalog/courses/?search=x" -> "catalog/courses?search=x" is fine
  // too -- the trailing-slash trim only touches the very end of the string.
  return djangoPath.replace(/^\/?api\//, "").replace(/\/+$/, "");
}

function extractError(data) {
  if (!data) return null;
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  const firstKey = Object.keys(data)[0];
  if (!firstKey) return null;
  const value = data[firstKey];
  const message = Array.isArray(value) ? value[0] : value;
  return firstKey === "non_field_errors" ? message : `${firstKey}: ${message}`;
}

async function request(djangoPath, { method = "GET", body, isMultipart = false } = {}) {
  const init = { method };
  if (body !== undefined) {
    if (isMultipart) {
      init.body = body;
    } else {
      init.headers = { "Content-Type": "application/json" };
      init.body = JSON.stringify(body);
    }
  }

  const res = await fetch(`/api/public-data/${toProxyPath(djangoPath)}`, init);

  const text = await res.text().catch(() => "");
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    throw new Error(extractError(data) || `Request failed (${res.status}).`);
  }
  return data;
}

export function publicGetClient(path) {
  return request(path, { method: "GET" });
}

/** Marks a lesson watched for the given enrollment -- see
 * EnrollmentViewSet.update_progress in backend/enrollments/views.py, which
 * recomputes the enrollment's overall progress_percent (and flips it to
 * COMPLETED at 100%) from the LessonProgress rows this creates. */
export function markLessonComplete(enrollmentId, lessonId) {
  return request(`/api/enrollments/enrollments/${enrollmentId}/progress/update/`, {
    method: "POST",
    body: { lesson_id: lessonId, is_completed: true },
  });
}

/** Enrolls the signed-in visitor. Free courses activate immediately; paid
 * courses come back with requires_payment: true (see EnrollmentViewSet.create
 * in backend/enrollments/views.py) -- the caller decides where to send the
 * visitor next based on that. */
export function enrollInCourse(courseSlug) {
  return request("/api/enrollments/enrollments/", {
    method: "POST",
    body: { course_slug: courseSlug },
  });
}

/** Opens (or reuses) a Razorpay order for a paid course. See
 * CreateOrderView in backend/payments/views.py -- the amount always comes
 * from the database, never the request body. */
export function createOrder(courseSlug) {
  return request("/api/payments/payments/create-order/", {
    method: "POST",
    body: { course_slug: courseSlug },
  });
}

/** Confirms a completed (or dev-mode simulated) payment. See
 * VerifyPaymentView -- this is the security boundary that actually
 * activates the enrollment. */
export function verifyPayment({ orderId, paymentId, signature, method }) {
  return request("/api/payments/payments/verify/", {
    method: "POST",
    body: {
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
      method,
    },
  });
}

/** Sends a message from the Contact page. Requires the visitor to be signed
 * in -- see ContactMessageView in backend/accounts/views.py, which always
 * uses request.user's name/email as the sender rather than trusting a
 * client-supplied field. */
export function sendContactMessage({ subject, message }) {
  return request("/api/accounts/contact/", {
    method: "POST",
    body: { subject, message },
  });
}

/** Submits a star rating + comment from the Feedback page. Requires the
 * visitor to be signed in -- see FeedbackListCreateView in
 * backend/feedback/views.py, which always attributes it to request.user.
 * New submissions start unpublished until an admin approves them, so this
 * won't appear on the homepage's feedback section immediately. */
export function sendFeedback({ rating, message }) {
  return request("/api/feedback/", {
    method: "POST",
    body: { rating, message },
  });
}

/** Updates the signed-in visitor's name/avatar. `updates` may include
 * first_name/last_name (strings) and/or avatar (a File). */
export function updateProfile(updates) {
  const form = new FormData();
  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined && value !== null) form.append(key, value);
  }
  return request("/api/accounts/me/", { method: "PATCH", body: form, isMultipart: true });
}
