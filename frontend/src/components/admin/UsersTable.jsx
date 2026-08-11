"use client";

import { useRouter } from "next/navigation";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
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

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function fullName(row) {
  const name = [row.first_name, row.last_name].filter(Boolean).join(" ");
  return name || "—";
}

export default function UsersTable({ rows, count, page, pageSize }) {
  const router = useRouter();
  const pageCount = Math.max(1, Math.ceil(count / pageSize));

  return (
    <Box>
      <Stack direction="row" spacing={1} sx={{ alignItems: "baseline", mb: 0.5 }}>
        <Typography variant="h4">Users</Typography>
        <Typography variant="body2" color="text.secondary">
          {count} total
        </Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Live from /api/accounts/users/ -- everyone who has signed up on the website.
      </Typography>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Joined</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                      No users have signed up yet.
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
                          {row.email}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>{fullName(row)}</TableCell>
                  <TableCell>{row.contact || "—"}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={row.is_superuser ? "Admin" : row.is_staff ? "Staff" : "Student"}
                      color={row.is_superuser ? "secondary" : "default"}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={row.is_active ? "Active" : "Inactive"}
                      color={row.is_active ? "success" : "default"}
                    />
                  </TableCell>
                  <TableCell align="right">{formatDate(row.date_joined)}</TableCell>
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
              onChange={(_, value) => router.push(`/admin/users?page=${value}`)}
            />
          </Stack>
        )}
      </Card>
    </Box>
  );
}
