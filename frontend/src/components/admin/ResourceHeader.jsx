import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Title + live row count + optional description + "New X" action, shared
 * by every admin resource table page. */
export default function ResourceHeader({ title, count, description, actionLabel, onAction }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between md:mb-6">
      <div>
        <div className="flex items-baseline gap-2">
          <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
          <span className="text-sm text-muted-foreground">{count} total</span>
        </div>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actionLabel && (
        <Button onClick={onAction} className="w-full shrink-0 sm:w-auto">
          <Plus data-icon="inline-start" className="size-4" />
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
