"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RESOURCES } from "@/lib/adminResources";
import DeleteConfirmDialog from "./DeleteConfirmDialog";
import ResourceFormDialog from "./ResourceFormDialog";
import ResourceHeader from "./ResourceHeader";
import ResourcePagination from "./ResourcePagination";
import RowActions from "./RowActions";
import StatusBadge from "./StatusBadge";
import { useResourceCrud } from "./useResourceCrud";

const resource = RESOURCES.instructors;

export default function InstructorsTable({ rows, count, page, pageSize }) {
  const pageCount = Math.max(1, Math.ceil(count / pageSize));
  const crud = useResourceCrud(resource);

  return (
    <div>
      <ResourceHeader
        title="Instructors"
        count={count}
        description="Live from /api/instructors/instructors/."
        actionLabel="New instructor"
        onAction={crud.openCreate}
      />

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Instructor</TableHead>
              <TableHead>Expertise</TableHead>
              <TableHead className="text-right">Experience</TableHead>
              <TableHead className="text-right">Courses</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center whitespace-normal text-muted-foreground">
                  No instructors yet.
                </TableCell>
              </TableRow>
            )}
            {rows.map((inst) => (
              <TableRow key={inst.id}>
                <TableCell className="pl-4">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={inst.avatar || undefined} />
                      <AvatarFallback>{inst.full_name?.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="max-w-48 truncate text-sm font-medium text-foreground">{inst.full_name}</p>
                      <p className="truncate text-xs text-muted-foreground">{inst.headline}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="max-w-56 truncate text-muted-foreground">
                  {(inst.expertise_list || []).join(", ") || "—"}
                </TableCell>
                <TableCell className="text-right">{inst.years_of_experience}y</TableCell>
                <TableCell className="text-right">{inst.course_count}</TableCell>
                <TableCell>
                  {inst.is_active === undefined ? (
                    <span className="text-sm text-muted-foreground">—</span>
                  ) : (
                    <StatusBadge label={inst.is_active ? "Active" : "Inactive"} tone={inst.is_active ? "success" : "neutral"} />
                  )}
                </TableCell>
                <TableCell className="pr-4 text-right">
                  <RowActions
                    onEdit={() => crud.openEdit(inst)}
                    onDelete={() => crud.setDeletingRow(inst)}
                    loading={crud.loadingRowKey === inst.slug}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {pageCount > 1 && (
          <div className="border-t p-3">
            <ResourcePagination page={page} pageCount={pageCount} basePath="/admin/instructors" />
          </div>
        )}
      </Card>

      <ResourceFormDialog
        open={crud.formOpen}
        mode={crud.editingRow ? "edit" : "create"}
        resource={resource}
        row={crud.editingRow}
        onClose={crud.closeForm}
        onSubmit={crud.submit}
      />
      <DeleteConfirmDialog
        open={Boolean(crud.deletingRow)}
        itemLabel={crud.deletingRow?.full_name || "This instructor"}
        busy={crud.deleteBusy}
        onCancel={() => crud.setDeletingRow(null)}
        onConfirm={crud.confirmDelete}
      />
    </div>
  );
}
