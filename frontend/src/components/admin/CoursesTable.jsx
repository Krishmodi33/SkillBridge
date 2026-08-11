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

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const STATUS_COLOR = { DRAFT: "default", PUBLISHED: "success", ARCHIVED: "warning" };
const LEVEL_COLOR = { BEGINNER: "info", INTERMEDIATE: "warning", ADVANCED: "error" };

const resource = RESOURCES.courses;

export default function CoursesTable({ rows, count, page, pageSize, fkOptions }) {
  const router = useRouter();
  const pageCount = Math.max(1, Math.ceil(count / pageSize));
  const crud = useResourceCrud(resource);

  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: "baseline", justifyContent: "space-between", mb: 0.5 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: "baseline" }}>
          <Typography variant="h4">Courses</Typography>
          <Typography variant="body2" color="text.secondary">
            {count} total
          </Typography>
        </Stack>
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={crud.openCreate}>
          New course
        </Button>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Live from /api/catalog/courses/.
      </Typography>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Course</TableCell>
                <TableCell>Instructor</TableCell>
                <TableCell>Level</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Price</TableCell>
                <TableCell align="right">Enrolled</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7}>
                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                      No courses yet.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {rows.map((course) => (
                <TableRow key={course.id} hover>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                      <Avatar
                        variant="rounded"
                        src={course.thumbnail || undefined}
                        sx={{ width: 44, height: 44, bgcolor: "grey.200", color: "grey.700" }}
                      >
                        {course.title?.slice(0, 2).toUpperCase()}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={600} noWrap>
                          {course.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                          {course.category_name}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>{course.instructor_name}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={course.level}
                      color={LEVEL_COLOR[course.level] ?? "default"}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={course.status ?? "PUBLISHED"}
                      color={STATUS_COLOR[course.status] ?? "success"}
                    />
                  </TableCell>
                  <TableCell align="right">
                    {course.discount_price ? (
                      <Stack sx={{ alignItems: "flex-end" }}>
                        <Typography variant="body2" fontWeight={600}>
                          {currency.format(course.discount_price)}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ textDecoration: "line-through" }}
                        >
                          {currency.format(course.price)}
                        </Typography>
                      </Stack>
                    ) : (
                      currency.format(course.price)
                    )}
                  </TableCell>
                  <TableCell align="right">{course.enrolled_count}</TableCell>
                  <TableCell align="right">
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
        </TableContainer>

        {pageCount > 1 && (
          <Stack direction="row" sx={{ justifyContent: "flex-end", p: 2 }}>
            <Pagination
              page={page}
              count={pageCount}
              color="primary"
              onChange={(_, value) => router.push(`/admin/courses?page=${value}`)}
            />
          </Stack>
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
      <CrudSnackbar snackbar={crud.snackbar} onClose={() => crud.setSnackbar(null)} />
    </Box>
  );
}
