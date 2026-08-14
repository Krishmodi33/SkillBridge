"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { BookOpen, ClipboardList, CreditCard, GraduationCap, Users } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatCard from "./StatCard";
import StatusBadge from "./StatusBadge";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const STATUS_TONE = {
  PENDING: "warning",
  ACTIVE: "info",
  COMPLETED: "success",
  CANCELLED: "neutral",
  REFUNDED: "error",
};

const chartConfig = {
  count: { label: "Enrollments", color: "var(--chart-1)" },
};

export default function DashboardView({ stats, enrollmentBreakdown, recentEnrollments }) {
  const statCards = [
    { title: "Users", value: stats.users, icon: Users, color: "warning" },
    { title: "Courses", value: stats.courses, icon: BookOpen, color: "primary" },
    { title: "Enrollments", value: stats.enrollments, icon: ClipboardList, color: "info" },
    { title: "Instructors", value: stats.instructors, icon: GraduationCap, color: "secondary" },
    {
      title: `Revenue · ${stats.paidOrders} paid orders`,
      value: currency.format(stats.revenue),
      icon: CreditCard,
      color: "success",
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
      <p className="mt-0.5 mb-6 text-sm text-muted-foreground md:mb-8">
        Live data from the SkillBridge API.
      </p>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-5 md:mb-8">
        {statCards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-12">
        <Card className="md:col-span-5">
          <CardHeader>
            <CardTitle>Enrollments by status</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="aspect-auto h-56 w-full sm:h-64">
              <BarChart data={enrollmentBreakdown} margin={{ left: -20 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="status" tickLine={false} axisLine={false} tickMargin={8} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} width={40} fontSize={11} allowDecimals={false} />
                <ChartTooltip cursor={{ fill: "var(--muted)", radius: 6 }} content={<ChartTooltipContent />} />
                <Bar
                  dataKey="count"
                  fill="var(--color-count)"
                  radius={[6, 6, 0, 0]}
                  activeBar={{ fillOpacity: 0.85 }}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="md:col-span-7">
          <CardHeader>
            <CardTitle>Recent enrollments</CardTitle>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Student</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead className="pr-4 text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentEnrollments.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="py-6 text-center whitespace-normal text-muted-foreground">
                      No enrollments yet.
                    </TableCell>
                  </TableRow>
                )}
                {recentEnrollments.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar size="sm">
                          <AvatarFallback className="text-xs">
                            {(row.username || "?").slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">{row.username}</p>
                          <p className="truncate text-xs text-muted-foreground">{row.user_email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-40 truncate">{row.course_title}</TableCell>
                    <TableCell className="pr-4 text-right">
                      <StatusBadge label={row.status} tone={STATUS_TONE[row.status] ?? "neutral"} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
