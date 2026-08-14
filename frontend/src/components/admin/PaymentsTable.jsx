"use client";

import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ResourceHeader from "./ResourceHeader";
import ResourcePagination from "./ResourcePagination";
import StatusBadge from "./StatusBadge";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const STATUS_TONE = {
  CREATED: "neutral",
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
  const pageCount = Math.max(1, Math.ceil(count / pageSize));

  return (
    <div>
      <ResourceHeader
        title="Payments"
        count={count}
        description="Live from /api/payments/payments/. Read-only by design -- payment rows are a financial record written only by the gateway/webhook flow (see backend/payments/views.py)."
      />

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Student</TableHead>
              <TableHead>Course</TableHead>
              <TableHead>Gateway order</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="pr-4 text-right">Paid at</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center whitespace-normal text-muted-foreground">
                  No payments yet.
                </TableCell>
              </TableRow>
            )}
            {rows.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="pl-4">
                  <p className="text-sm font-medium text-foreground">{p.username}</p>
                  <p className="text-xs text-muted-foreground">{p.user_email}</p>
                </TableCell>
                <TableCell className="max-w-44 truncate">{p.course_title}</TableCell>
                <TableCell className="text-muted-foreground">{p.gateway_order_id}</TableCell>
                <TableCell>{p.method || "—"}</TableCell>
                <TableCell>
                  <StatusBadge label={p.status} tone={STATUS_TONE[p.status] ?? "neutral"} />
                </TableCell>
                <TableCell className="text-right">{currency.format(p.amount)}</TableCell>
                <TableCell className="pr-4 text-right">{formatDate(p.paid_at)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {pageCount > 1 && (
          <div className="border-t p-3">
            <ResourcePagination page={page} pageCount={pageCount} basePath="/admin/payments" />
          </div>
        )}
      </Card>
    </div>
  );
}
