// Categories have no color field on the backend (see Category model in
// catalog/models.py) -- the spine color on a course/category card is
// deterministically derived from the slug instead, so the same category
// always renders the same hue without a schema change.

const PALETTE = [
  { spine: "bg-amber-500", text: "text-amber-600 dark:text-amber-400", soft: "bg-amber-500/10" },
  { spine: "bg-sky-500", text: "text-sky-600 dark:text-sky-400", soft: "bg-sky-500/10" },
  { spine: "bg-violet-500", text: "text-violet-600 dark:text-violet-400", soft: "bg-violet-500/10" },
  { spine: "bg-rose-500", text: "text-rose-600 dark:text-rose-400", soft: "bg-rose-500/10" },
  { spine: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400", soft: "bg-emerald-500/10" },
  { spine: "bg-orange-500", text: "text-orange-600 dark:text-orange-400", soft: "bg-orange-500/10" },
  { spine: "bg-teal-500", text: "text-teal-600 dark:text-teal-400", soft: "bg-teal-500/10" },
];

export function categoryColour(slug) {
  if (!slug) return PALETTE[0];
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return PALETTE[hash % PALETTE.length];
}

// Mirrors Course.Level choices in catalog/models.py.
export const LEVELS = [
  { value: "BEGINNER", label: "Beginner" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
];
