/**
 * Flattens DRF's nested validation-error shape ({field: ["msg", ...]} or
 * {non_field_errors: [...]} or {detail: "..."}) into one readable string.
 * Shared by every Next.js route handler that proxies a Django POST and
 * needs to hand the client a single error message.
 */
export function flattenDrfError(data, fallback) {
  return (
    data?.non_field_errors?.[0] ||
    data?.detail ||
    Object.values(data || {})[0]?.[0] ||
    fallback
  );
}
