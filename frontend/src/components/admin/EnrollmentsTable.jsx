"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { updateResource, deleteResource } from "@/lib/adminClient";
import DeleteConfirmDialog from "./DeleteConfirmDialog";
import ResourceHeader from "./ResourceHeader";
import ResourcePagination from "./ResourcePagination";
import RowActions from "./RowActions";
import StatusBadge from "./StatusBadge";

const STATUS_TONE = {
  PENDING: "warning",
  ACTIVE: "info",
  COMPLETED: "success",
  CANCELLED: "neutral",
  REFUNDED: "error",
};
const STATUSES = ["PENDING", "ACTIVE", "COMPLETED", "CANCELLED", "REFUNDED"];

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusDialog({ row, onClose, onSaved }) {
  const [status, setStatus] = useState(row?.status || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    setBusy(true);
    setError("");
    try {
      // Enrollment status can't be PATCHed on the main detail endpoint --
      // EnrollmentSerializer marks every field read-only on purpose (see
      // backend/enrollments/serializers.py). The set_status action is the
      // one admin-only door for overriding it.
      await updateResource(`/api/enrollments/enrollments/${row.id}/set_status/`, { status });
      onSaved();
    } catch (err) {
      setError(err.message || "Couldn't update status.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={Boolean(row)} onOpenChange={(next) => !next && !busy && onClose()}>
      <DialogContent showCloseButton={!busy} className="sm:max-w-xs">
        <DialogHeader>
          <DialogTitle>Change enrollment status</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          {error && <p className="text-sm text-destructive">{error}</p>}
          <p className="text-sm text-muted-foreground">
            {row?.username} · {row?.course_title}
          </p>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function EnrollmentsTable({ rows, count, page, pageSize }) {
  const router = useRouter();
  const pageCount = Math.max(1, Math.ceil(count / pageSize));

  const [statusRow, setStatusRow] = useState(null);
  const [deletingRow, setDeletingRow] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function confirmDelete() {
    if (!deletingRow) return;
    setDeleteBusy(true);
    try {
      await deleteResource(`/api/enrollments/enrollments/${deletingRow.id}/`);
      toast.success("Enrollment deleted.");
      setDeletingRow(null);
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div>
      <ResourceHeader
        title="Enrollments"
        count={count}
        description="Live from /api/enrollments/enrollments/. Created automatically at checkout -- admins can override status or remove a row here."
      />

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Student</TableHead>
              <TableHead>Course</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-40">Progress</TableHead>
              <TableHead className="text-right">Enrolled</TableHead>
              <TableHead className="pr-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center whitespace-normal text-muted-foreground">
                  No enrollments yet.
                </TableCell>
              </TableRow>
            )}
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="pl-4">
                  <div className="flex items-center gap-2.5">
                    <Avatar size="sm">
                      <AvatarFallback className="text-xs">
                        {(row.username || "?").slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="max-w-36 truncate text-sm font-medium text-foreground">{row.username}</p>
                      <p className="truncate text-xs text-muted-foreground">{row.user_email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="max-w-44 truncate">{row.course_title}</TableCell>
                <TableCell>
                  <StatusBadge label={row.status} tone={STATUS_TONE[row.status] ?? "neutral"} />
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-[width]"
                        style={{ width: `${Math.min(100, Math.max(0, row.progress_percent ?? 0))}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {row.completed_lessons}/{row.total_lessons} lessons
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right">{formatDate(row.enrolled_at || row.created_at)}</TableCell>
                <TableCell className="pr-4 text-right">
                  <RowActions onEdit={() => setStatusRow(row)} onDelete={() => setDeletingRow(row)} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {pageCount > 1 && (
          <div className="border-t p-3">
            <ResourcePagination page={page} pageCount={pageCount} basePath="/admin/enrollments" />
          </div>
        )}
      </Card>

      {statusRow && (
        <StatusDialog
          row={statusRow}
          onClose={() => setStatusRow(null)}
          onSaved={() => {
            setStatusRow(null);
            toast.success("Status updated.");
            router.refresh();
          }}
        />
      )}
      <DeleteConfirmDialog
        open={Boolean(deletingRow)}
        itemLabel="This enrollment"
        busy={deleteBusy}
        onCancel={() => setDeletingRow(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
