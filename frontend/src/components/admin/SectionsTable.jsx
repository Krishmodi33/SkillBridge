"use client";

import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RESOURCES } from "@/lib/adminResources";
import DeleteConfirmDialog from "./DeleteConfirmDialog";
import ResourceFormDialog from "./ResourceFormDialog";
import ResourceHeader from "./ResourceHeader";
import ResourcePagination from "./ResourcePagination";
import RowActions from "./RowActions";
import { useResourceCrud } from "./useResourceCrud";

const resource = RESOURCES.sections;

export default function SectionsTable({ rows, count, page, pageSize, fkOptions, courseTitleById }) {
  const pageCount = Math.max(1, Math.ceil(count / pageSize));
  const crud = useResourceCrud(resource);

  return (
    <div>
      <ResourceHeader
        title="Sections"
        count={count}
        description="Live from /api/coursecontent/sections/. Chapters that group lessons inside a course."
        actionLabel="New section"
        onAction={crud.openCreate}
      />

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Section</TableHead>
              <TableHead>Course</TableHead>
              <TableHead className="text-right">Order</TableHead>
              <TableHead className="pr-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-8 text-center whitespace-normal text-muted-foreground">
                  No sections yet.
                </TableCell>
              </TableRow>
            )}
            {rows.map((section) => (
              <TableRow key={section.id}>
                <TableCell className="max-w-72 truncate pl-4 font-medium text-foreground">{section.title}</TableCell>
                <TableCell className="max-w-52 truncate text-muted-foreground">
                  {courseTitleById[section.course] || `#${section.course}`}
                </TableCell>
                <TableCell className="text-right">{section.order}</TableCell>
                <TableCell className="pr-4 text-right">
                  <RowActions
                    onEdit={() => crud.openEdit(section)}
                    onDelete={() => crud.setDeletingRow(section)}
                    loading={crud.loadingRowKey === section.id}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {pageCount > 1 && (
          <div className="border-t p-3">
            <ResourcePagination page={page} pageCount={pageCount} basePath="/admin/sections" />
          </div>
        )}
      </Card>

      <ResourceFormDialog
        open={crud.formOpen}
        mode={crud.editingRow ? "edit" : "create"}
        resource={resource}
        row={crud.editingRow}
        fkOptions={fkOptions}
        onClose={crud.closeForm}
        onSubmit={crud.submit}
      />
      <DeleteConfirmDialog
        open={Boolean(crud.deletingRow)}
        itemLabel={crud.deletingRow?.title || "This section"}
        busy={crud.deleteBusy}
        onCancel={() => crud.setDeletingRow(null)}
        onConfirm={crud.confirmDelete}
      />
    </div>
  );
}
