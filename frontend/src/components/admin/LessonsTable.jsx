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

const resource = RESOURCES.lessons;
const CONTENT_TONE = { VIDEO: "info", ARTICLE: "neutral", PDF: "warning", QUIZ: "secondary" };

export default function LessonsTable({ rows, count, page, pageSize, fkOptions, sectionById, courseTitleById }) {
  const pageCount = Math.max(1, Math.ceil(count / pageSize));
  const crud = useResourceCrud(resource);

  return (
    <div>
      <ResourceHeader
        title="Lessons"
        count={count}
        description="Live from /api/coursecontent/lessons/."
        actionLabel="New lesson"
        onAction={crud.openCreate}
      />

      <Card className="py-0">
        <Table className="min-w-190">
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Lesson</TableHead>
              <TableHead>Course / Section</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Preview</TableHead>
              <TableHead className="text-right">Order</TableHead>
              <TableHead className="pr-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center whitespace-normal text-muted-foreground">
                  No lessons yet.
                </TableCell>
              </TableRow>
            )}
            {rows.map((lesson) => {
              const section = sectionById[lesson.section];
              return (
                <TableRow key={lesson.id}>
                  <TableCell className="max-w-52 truncate pl-4 font-medium text-foreground">{lesson.title}</TableCell>
                  <TableCell className="max-w-52 truncate text-muted-foreground">
                    {section
                      ? `${courseTitleById[section.course] || `Course #${section.course}`} › ${section.title}`
                      : `Section #${lesson.section}`}
                  </TableCell>
                  <TableCell>
                    <StatusBadge label={lesson.content_type} tone={CONTENT_TONE[lesson.content_type] ?? "neutral"} outline />
                  </TableCell>
                  <TableCell>{lesson.is_preview ? <StatusBadge label="Free" tone="success" /> : "—"}</TableCell>
                  <TableCell className="text-right">{lesson.order}</TableCell>
                  <TableCell className="pr-4 text-right">
                    <RowActions
                      onEdit={() => crud.openEdit(lesson)}
                      onDelete={() => crud.setDeletingRow(lesson)}
                      loading={crud.loadingRowKey === lesson.id}
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        {pageCount > 1 && (
          <div className="border-t p-3">
            <ResourcePagination page={page} pageCount={pageCount} basePath="/admin/lessons" />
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
        itemLabel={crud.deletingRow?.title || "This lesson"}
        busy={crud.deleteBusy}
        onCancel={() => crud.setDeletingRow(null)}
        onConfirm={crud.confirmDelete}
      />
    </div>
  );
}
