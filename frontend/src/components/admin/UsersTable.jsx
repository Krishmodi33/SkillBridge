"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ResourceHeader from "./ResourceHeader";
import ResourcePagination from "./ResourcePagination";
import StatusBadge from "./StatusBadge";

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
  const pageCount = Math.max(1, Math.ceil(count / pageSize));

  return (
    <div>
      <ResourceHeader
        title="Users"
        count={count}
        description="Live from /api/accounts/users/ -- everyone who has signed up on the website."
      />

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">User</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-4 text-right">Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center whitespace-normal text-muted-foreground">
                  No users have signed up yet.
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
                      <p className="max-w-40 truncate text-sm font-medium text-foreground">{row.username}</p>
                      <p className="truncate text-xs text-muted-foreground">{row.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{fullName(row)}</TableCell>
                <TableCell>{row.contact || "—"}</TableCell>
                <TableCell>
                  <StatusBadge
                    label={row.is_superuser ? "Admin" : row.is_staff ? "Staff" : "Student"}
                    tone={row.is_superuser ? "secondary" : "neutral"}
                  />
                </TableCell>
                <TableCell>
                  <StatusBadge label={row.is_active ? "Active" : "Inactive"} tone={row.is_active ? "success" : "neutral"} />
                </TableCell>
                <TableCell className="pr-4 text-right">{formatDate(row.date_joined)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {pageCount > 1 && (
          <div className="border-t p-3">
            <ResourcePagination page={page} pageCount={pageCount} basePath="/admin/users" />
          </div>
        )}
      </Card>
    </div>
  );
}
