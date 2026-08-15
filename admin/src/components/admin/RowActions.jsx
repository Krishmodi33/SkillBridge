"use client";

import { Loader2, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** Edit/Delete icon pair shared by every admin resource table. `loading`
 * shows a spinner in place of the edit icon while that row's full detail
 * record is being fetched (see useResourceCrud's openEdit). */
export default function RowActions({ onEdit, onDelete, loading }) {
  return (
    <div className="flex items-center justify-end gap-0.5">
      <Tooltip>
        <TooltipTrigger
          render={<Button variant="ghost" size="icon-sm" onClick={onEdit} disabled={loading} aria-label="Edit" />}
        >
          {loading ? <Loader2 className="size-3.5 animate-spin" /> : <Pencil className="size-3.5" />}
        </TooltipTrigger>
        <TooltipContent>Edit</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onDelete}
              disabled={loading}
              aria-label="Delete"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            />
          }
        >
          <Trash2 className="size-3.5" />
        </TooltipTrigger>
        <TooltipContent>Delete</TooltipContent>
      </Tooltip>
    </div>
  );
}
