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

const resource = RESOURCES.lessons;
const CONTENT_COLOR = { VIDEO: "info", ARTICLE: "default", PDF: "warning", QUIZ: "secondary" };

export default function LessonsTable({ rows, count, page, pageSize, fkOptions, sectionById, courseTitleById }) {
  const router = useRouter();
  const pageCount = Math.max(1, Math.ceil(count / pageSize));
  const crud = useResourceCrud(resource);

  return (
    <Box>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={{ xs: 1.5, sm: 0 }}
        sx={{ alignItems: { xs: "stretch", sm: "baseline" }, justifyContent: "space-between", mb: 0.5 }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: "baseline" }}>
          <Typography variant="h4">Lessons</Typography>
          <Typography variant="body2" color="text.secondary">
            {count} total
          </Typography>
        </Stack>
        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={crud.openCreate}
          sx={{ alignSelf: { xs: "stretch", sm: "auto" } }}
        >
          New lesson
        </Button>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: { xs: 3, md: 4 } }}>
        Live from /api/coursecontent/lessons/.
      </Typography>

      <Card>
        <TableContainer>
          <Table sx={{ minWidth: 760 }}>
            <TableHead>
              <TableRow>
                <TableCell>Lesson</TableCell>
                <TableCell>Course / Section</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Preview</TableCell>
                <TableCell align="right">Order</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                      No lessons yet.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {rows.map((lesson) => {
                const section = sectionById[lesson.section];
                return (
                  <TableRow key={lesson.id} hover>
                    <TableCell sx={{ maxWidth: 220 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>
                        {lesson.title}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ maxWidth: 220 }}>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {section ? `${courseTitleById[section.course] || `Course #${section.course}`} › ${section.title}` : `Section #${lesson.section}`}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={lesson.content_type}
                        color={CONTENT_COLOR[lesson.content_type] ?? "default"}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      {lesson.is_preview ? <Chip size="small" label="Free" color="success" /> : "—"}
                    </TableCell>
                    <TableCell align="right">{lesson.order}</TableCell>
                    <TableCell align="right">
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
        </TableContainer>

        {pageCount > 1 && (
          <Stack direction="row" sx={{ justifyContent: { xs: "center", sm: "flex-end" }, p: 2 }}>
            <Pagination
              page={page}
              count={pageCount}
              color="primary"
              siblingCount={0}
              onChange={(_, value) => router.push(`/admin/lessons?page=${value}`)}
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
        itemLabel={crud.deletingRow?.title || "This lesson"}
        busy={crud.deleteBusy}
        onCancel={() => crud.setDeletingRow(null)}
        onConfirm={crud.confirmDelete}
      />
      <CrudSnackbar snackbar={crud.snackbar} onClose={() => crud.setSnackbar(null)} />
    </Box>
  );
}
