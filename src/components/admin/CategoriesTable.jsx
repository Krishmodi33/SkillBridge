"use client";

import { useRouter } from "next/navigation";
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

const resource = RESOURCES.categories;

export default function CategoriesTable({ rows, count, page, pageSize }) {
  const router = useRouter();
  const pageCount = Math.max(1, Math.ceil(count / pageSize));
  const crud = useResourceCrud(resource);

  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: "baseline", justifyContent: "space-between", mb: 0.5 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: "baseline" }}>
          <Typography variant="h4">Categories</Typography>
          <Typography variant="body2" color="text.secondary">
            {count} total
          </Typography>
        </Stack>
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={crud.openCreate}>
          New category
        </Button>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Live from /api/catalog/categories/.
      </Typography>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Slug</TableCell>
                <TableCell>Icon</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Courses</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                      No categories yet.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {rows.map((cat) => (
                <TableRow key={cat.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {cat.name}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {cat.slug}
                    </Typography>
                  </TableCell>
                  <TableCell>{cat.icon || "—"}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={cat.is_active ? "Active" : "Inactive"}
                      color={cat.is_active ? "success" : "default"}
                    />
                  </TableCell>
                  <TableCell align="right">{cat.course_count}</TableCell>
                  <TableCell align="right">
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
        </TableContainer>

        {pageCount > 1 && (
          <Stack direction="row" sx={{ justifyContent: "flex-end", p: 2 }}>
            <Pagination
              page={page}
              count={pageCount}
              color="primary"
              onChange={(_, value) => router.push(`/admin/categories?page=${value}`)}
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
        itemLabel={crud.deletingRow?.name || "This category"}
        busy={crud.deleteBusy}
        onCancel={() => crud.setDeletingRow(null)}
        onConfirm={crud.confirmDelete}
      />
      <CrudSnackbar snackbar={crud.snackbar} onClose={() => crud.setSnackbar(null)} />
    </Box>
  );
}
