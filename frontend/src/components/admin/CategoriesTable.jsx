"use client";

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

const resource = RESOURCES.categories;

export default function CategoriesTable({ rows, count, page, pageSize }) {
  const pageCount = Math.max(1, Math.ceil(count / pageSize));
  const crud = useResourceCrud(resource);

  return (
    <div>
      <ResourceHeader
        title="Categories"
        count={count}
        description="Live from /api/catalog/categories/."
        actionLabel="New category"
        onAction={crud.openCreate}
      />

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Icon</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Courses</TableHead>
              <TableHead className="pr-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center whitespace-normal text-muted-foreground">
                  No categories yet.
                </TableCell>
              </TableRow>
            )}
            {rows.map((cat) => (
              <TableRow key={cat.id}>
                <TableCell className="pl-4 font-medium text-foreground">{cat.name}</TableCell>
                <TableCell className="text-muted-foreground">{cat.slug}</TableCell>
                <TableCell>{cat.icon || "—"}</TableCell>
                <TableCell>
                  <StatusBadge label={cat.is_active ? "Active" : "Inactive"} tone={cat.is_active ? "success" : "neutral"} />
                </TableCell>
                <TableCell className="text-right">{cat.course_count}</TableCell>
                <TableCell className="pr-4 text-right">
                  <RowActions
                    onEdit={() => crud.openEdit(cat)}
                    onDelete={() => crud.setDeletingRow(cat)}
                    loading={crud.loadingRowKey === cat.slug}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {pageCount > 1 && (
          <div className="border-t p-3">
            <ResourcePagination page={page} pageCount={pageCount} basePath="/admin/categories" />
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
        itemLabel={crud.deletingRow?.name || "This category"}
        busy={crud.deleteBusy}
        onCancel={() => crud.setDeletingRow(null)}
        onConfirm={crud.confirmDelete}
      />
    </div>
  );
}
