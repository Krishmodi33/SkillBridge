import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const COLOR_STYLES = {
  primary: "bg-primary/10 text-primary",
  secondary: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  info: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  error: "bg-destructive/10 text-destructive",
};

export default function StatCard({ title, value, icon: Icon, color = "primary" }) {
  return (
    <Card className="h-full p-4 sm:p-5">
      <div className="flex items-center gap-3 sm:gap-4">
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl sm:size-12",
            COLOR_STYLES[color] ?? COLOR_STYLES.primary
          )}
        >
          <Icon className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-foreground sm:text-xl">{value}</p>
          <p className="truncate text-sm text-muted-foreground">{title}</p>
        </div>
      </div>
    </Card>
  );
}
