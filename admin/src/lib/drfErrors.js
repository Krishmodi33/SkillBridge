/**
 * Flattens DRF's nested validation-error shape ({field: ["msg", ...]} or
 * {non_field_errors: [...]} or {detail: "..."}) into one readable string.
 * Mirrors frontend/src/lib/drfErrors.js -- this app's only Django POST
 * proxy that needs it is app/api/auth/login/route.js.
 */
export function flattenDrfError(data, fallback) {
  return (
    data?.non_field_errors?.[0] ||
    data?.detail ||
    Object.values(data || {})[0]?.[0] ||
    fallback
  );
}
