import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// Shared status/level pill used by every resource table, replacing MUI
// Chip's `color` prop. `tone` picks a semantic hue; `outline` switches from
// a soft tinted fill (default) to a bordered chip (used for "Level" today).
const TONE_FILL = {
  neutral: "bg-muted text-muted-foreground",
  primary: "bg-primary/10 text-primary",
  secondary: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  info: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  error: "bg-destructive/10 text-destructive",
};

const TONE_OUTLINE = {
  neutral: "border-border text-muted-foreground",
  primary: "border-primary/30 text-primary",
  secondary: "border-violet-500/30 text-violet-600 dark:text-violet-400",
  info: "border-sky-500/30 text-sky-600 dark:text-sky-400",
  success: "border-emerald-500/30 text-emerald-600 dark:text-emerald-400",
  warning: "border-amber-500/30 text-amber-600 dark:text-amber-400",
  error: "border-destructive/30 text-destructive",
};

export default function StatusBadge({ label, tone = "neutral", outline = false, className }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "font-semibold",
        outline
          ? cn("border bg-transparent", TONE_OUTLINE[tone] ?? TONE_OUTLINE.neutral)
          : cn("border-transparent", TONE_FILL[tone] ?? TONE_FILL.neutral),
        className
      )}
    >
      {label}
    </Badge>
  );
}
