"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import MenuItem from "@mui/material/MenuItem";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import { updateResource, deleteResource } from "@/lib/adminClient";
import DeleteConfirmDialog from "./DeleteConfirmDialog";
import CrudSnackbar from "./CrudSnackbar";

const STATUS_COLOR = {
  PENDING: "warning",
  ACTIVE: "info",
  COMPLETED: "success",
  CANCELLED: "default",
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
    <Dialog open={Boolean(row)} onClose={busy ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Change enrollment status</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {error && (
            <Typography variant="body2" color="error">
              {error}
            </Typography>
          )}
          <Typography variant="body2" color="text.secondary">
            {row?.username} · {row?.course_title}
          </Typography>
          <TextField select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <MenuItem key={s} value={s}>
                {s}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button variant="contained" onClick={handleSave} disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function EnrollmentsTable({ rows, count, page, pageSize }) {
  const router = useRouter();
  const pageCount = Math.max(1, Math.ceil(count / pageSize));

  const [statusRow, setStatusRow] = useState(null);
  const [deletingRow, setDeletingRow] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [snackbar, setSnackbar] = useState(null);

  async function confirmDelete() {
    if (!deletingRow) return;
    setDeleteBusy(true);
    try {
      await deleteResource(`/api/enrollments/enrollments/${deletingRow.id}/`);
      setSnackbar({ severity: "success", message: "Enrollment deleted." });
      setDeletingRow(null);
      router.refresh();
    } catch (err) {
      setSnackbar({ severity: "error", message: err.message });
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <Box>
      <Stack direction="row" spacing={1} sx={{ alignItems: "baseline", mb: 0.5 }}>
        <Typography variant="h4">Enrollments</Typography>
        <Typography variant="body2" color="text.secondary">
          {count} total
        </Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Live from /api/enrollments/enrollments/. Created automatically at checkout -- admins can
        override status or remove a row here.
      </Typography>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Student</TableCell>
                <TableCell>Course</TableCell>
                <TableCell>Status</TableCell>
                <TableCell sx={{ width: 160 }}>Progress</TableCell>
                <TableCell align="right">Enrolled</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                      No enrollments yet.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {rows.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          fontSize: 12,
                          bgcolor: "grey.300",
                          color: "grey.800",
                        }}
                      >
                        {(row.username || "?").slice(0, 2).toUpperCase()}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={600} noWrap>
                          {row.username}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                          {row.user_email}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>{row.course_title}</TableCell>
                  <TableCell>
                    <Chip size="small" label={row.status} color={STATUS_COLOR[row.status] ?? "default"} />
                  </TableCell>
                  <TableCell>
                    <Stack spacing={0.5}>
                      <LinearProgress
                        variant="determinate"
                        value={row.progress_percent ?? 0}
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {row.completed_lessons}/{row.total_lessons} lessons
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell align="right">{formatDate(row.enrolled_at || row.created_at)}</TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => setStatusRow(row)}>
                      <EditRoundedIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => setDeletingRow(row)}>
                      <DeleteOutlineRoundedIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {pageCount > 1 && (
          <Stack direction="row" sx={{ justifyContent: "flex-end", p: 2 }}>
            <Pagination
              page={page}
              count={pageCount}
              color="primary"
              onChange={(_, value) => router.push(`/admin/enrollments?page=${value}`)}
            />
          </Stack>
        )}
      </Card>

      {statusRow && (
        <StatusDialog
          row={statusRow}
          onClose={() => setStatusRow(null)}
          onSaved={() => {
            setStatusRow(null);
            setSnackbar({ severity: "success", message: "Status updated." });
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
      <CrudSnackbar snackbar={snackbar} onClose={() => setSnackbar(null)} />
    </Box>
  );
}
