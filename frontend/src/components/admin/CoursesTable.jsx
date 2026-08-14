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

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const STATUS_TONE = { DRAFT: "neutral", PUBLISHED: "success", ARCHIVED: "warning" };
const LEVEL_TONE = { BEGINNER: "info", INTERMEDIATE: "warning", ADVANCED: "error" };

const resource = RESOURCES.courses;

export default function CoursesTable({ rows, count, page, pageSize, fkOptions }) {
  const pageCount = Math.max(1, Math.ceil(count / pageSize));
  const crud = useResourceCrud(resource);

  return (
    <div>
      <ResourceHeader
        title="Courses"
        count={count}
        description="Live from /api/catalog/courses/."
        actionLabel="New course"
        onAction={crud.openCreate}
      />

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Course</TableHead>
              <TableHead>Instructor</TableHead>
              <TableHead>Level</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Enrolled</TableHead>
              <TableHead className="pr-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center whitespace-normal text-muted-foreground">
                  No courses yet.
                </TableCell>
              </TableRow>
            )}
            {rows.map((course) => (
              <TableRow key={course.id}>
                <TableCell className="pl-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="rounded-lg" size="lg">
                      <AvatarImage src={course.thumbnail || undefined} className="rounded-lg" />
                      <AvatarFallback className="rounded-lg">
                        {course.title?.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="max-w-52 truncate text-sm font-medium text-foreground">{course.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{course.category_name}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{course.instructor_name}</TableCell>
                <TableCell>
                  <StatusBadge label={course.level} tone={LEVEL_TONE[course.level] ?? "neutral"} outline />
                </TableCell>
                <TableCell>
                  <StatusBadge label={course.status ?? "PUBLISHED"} tone={STATUS_TONE[course.status] ?? "success"} />
                </TableCell>
                <TableCell className="text-right">
                  {course.discount_price ? (
                    <div>
                      <p className="font-medium text-foreground">{currency.format(course.discount_price)}</p>
                      <p className="text-xs text-muted-foreground line-through">{currency.format(course.price)}</p>
                    </div>
                  ) : (
                    currency.format(course.price)
                  )}
                </TableCell>
                <TableCell className="text-right">{course.enrolled_count}</TableCell>
                <TableCell className="pr-4 text-right">
                  <RowActions
                    onEdit={() => crud.openEdit(course)}
                    onDelete={() => crud.setDeletingRow(course)}
                    loading={crud.loadingRowKey === course.slug}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {pageCount > 1 && (
          <div className="border-t p-3">
            <ResourcePagination page={page} pageCount={pageCount} basePath="/admin/courses" />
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
        itemLabel={crud.deletingRow?.title || "This course"}
        busy={crud.deleteBusy}
        onCancel={() => crud.setDeletingRow(null)}
        onConfirm={crud.confirmDelete}
      />
    </div>
  );
}
