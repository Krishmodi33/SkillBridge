"use client";

import { useRouter } from "next/navigation";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { RESOURCES } from "@/lib/adminResources";
import ResourceFormDialog from "./ResourceFormDialog";
import DeleteConfirmDialog from "./DeleteConfirmDialog";
import CrudSnackbar from "./CrudSnackbar";
import RowActions from "./RowActions";
import { useResourceCrud } from "./useResourceCrud";

const resource = RESOURCES.instructors;

export default function InstructorsTable({ rows, count, page, pageSize }) {
  const router = useRouter();
  const pageCount = Math.max(1, Math.ceil(count / pageSize));
  const crud = useResourceCrud(resource);

  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: "baseline", justifyContent: "space-between", mb: 0.5 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: "baseline" }}>
          <Typography variant="h4">Instructors</Typography>
          <Typography variant="body2" color="text.secondary">
            {count} total
          </Typography>
        </Stack>
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={crud.openCreate}>
          New instructor
        </Button>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Live from /api/instructors/instructors/.
      </Typography>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Instructor</TableCell>
                <TableCell>Expertise</TableCell>
                <TableCell align="right">Experience</TableCell>
                <TableCell align="right">Courses</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                      No instructors yet.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {rows.map((inst) => (
                <TableRow key={inst.id} hover>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                      <Avatar
                        src={inst.avatar || undefined}
                        sx={{ width: 36, height: 36, bgcolor: "grey.300", color: "grey.800" }}
                      >
                        {inst.full_name?.slice(0, 2).toUpperCase()}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={600} noWrap>
                          {inst.full_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                          {inst.headline}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 220 }}>
                      {(inst.expertise_list || []).join(", ") || "—"}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">{inst.years_of_experience}y</TableCell>
                  <TableCell align="right">{inst.course_count}</TableCell>
                  <TableCell>
                    {inst.is_active === undefined ? (
                      <Typography variant="caption" color="text.disabled">
                        —
                      </Typography>
                    ) : (
                      <Chip
                        size="small"
                        label={inst.is_active ? "Active" : "Inactive"}
                        color={inst.is_active ? "success" : "default"}
                      />
                    )}
                  </TableCell>
                  <TableCell align="right">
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
        </TableContainer>

        {pageCount > 1 && (
          <Stack direction="row" sx={{ justifyContent: "flex-end", p: 2 }}>
            <Pagination
              page={page}
              count={pageCount}
              color="primary"
              onChange={(_, value) => router.push(`/admin/instructors?page=${value}`)}
            />
          </Stack>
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
      <CrudSnackbar snackbar={crud.snackbar} onClose={() => crud.setSnackbar(null)} />
    </Box>
  );
}
