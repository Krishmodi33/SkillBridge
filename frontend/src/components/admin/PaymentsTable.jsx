"use client";

import { useRouter } from "next/navigation";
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

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const STATUS_COLOR = {
  CREATED: "default",
  PENDING: "warning",
  SUCCESS: "success",
  FAILED: "error",
  REFUNDED: "info",
};

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function PaymentsTable({ rows, count, page, pageSize }) {
  const router = useRouter();
  const pageCount = Math.max(1, Math.ceil(count / pageSize));

  return (
    <Box>
      <Stack direction="row" spacing={1} sx={{ alignItems: "baseline", mb: 0.5 }}>
        <Typography variant="h4">Payments</Typography>
        <Typography variant="body2" color="text.secondary">
          {count} total
        </Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Live from /api/payments/payments/. Read-only by design -- payment rows are a financial
        record written only by the gateway/webhook flow (see backend/payments/views.py).
      </Typography>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Student</TableCell>
                <TableCell>Course</TableCell>
                <TableCell>Gateway order</TableCell>
                <TableCell>Method</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell align="right">Paid at</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7}>
                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                      No payments yet.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {rows.map((p) => (
                <TableRow key={p.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600} noWrap>
                      {p.username}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {p.user_email}
                    </Typography>
                  </TableCell>
                  <TableCell>{p.course_title}</TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {p.gateway_order_id}
                    </Typography>
                  </TableCell>
                  <TableCell>{p.method || "—"}</TableCell>
                  <TableCell>
                    <Chip size="small" label={p.status} color={STATUS_COLOR[p.status] ?? "default"} />
                  </TableCell>
                  <TableCell align="right">{currency.format(p.amount)}</TableCell>
                  <TableCell align="right">{formatDate(p.paid_at)}</TableCell>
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
              onChange={(_, value) => router.push(`/admin/payments?page=${value}`)}
            />
          </Stack>
        )}
      </Card>
    </Box>
  );
}
