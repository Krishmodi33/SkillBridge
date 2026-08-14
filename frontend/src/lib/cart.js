// Plain localStorage-backed cart -- there's no backend cart concept (see
// the plan: Payment is a strict one-row-per-Enrollment ledger), so this
// stays entirely client-side. Each item carries just enough to render a
// line and re-run the existing single-course checkout for it.

export const STORAGE_KEY = "sb-cart";
export const CART_EVENT = "sb-cart-change";

function read() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const items = raw ? JSON.parse(raw) : [];
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function write(items) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  // localStorage's own "storage" event only fires in *other* tabs -- this
  // is what lets same-tab listeners (the navbar badge, the cart page) know
  // something changed too.
  window.dispatchEvent(new CustomEvent(CART_EVENT));
}

export function getCart() {
  return read();
}

export function isInCart(slug) {
  return read().some((item) => item.slug === slug);
}

export function addItem(course) {
  const items = read();
  if (items.some((item) => item.slug === course.slug)) return items;
  const next = [
    ...items,
    {
      slug: course.slug,
      title: course.title,
      thumbnail: course.thumbnail ?? null,
      price: course.effective_price ?? course.price,
    },
  ];
  write(next);
  return next;
}

export function removeItem(slug) {
  const next = read().filter((item) => item.slug !== slug);
  write(next);
  return next;
}

export function clearCart() {
  write([]);
  return [];
}
