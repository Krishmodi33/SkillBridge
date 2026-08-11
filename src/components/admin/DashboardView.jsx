"use client";

import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { BarChart } from "@mui/x-charts/BarChart";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import AssignmentIndRoundedIcon from "@mui/icons-material/AssignmentIndRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import StatCard from "./StatCard";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const STATUS_COLOR = {
  PENDING: "warning",
  ACTIVE: "info",
  COMPLETED: "success",
  CANCELLED: "default",
  REFUNDED: "error",
};

function StatusChip({ status }) {
  return <Chip size="small" label={status} color={STATUS_COLOR[status] ?? "default"} />;
}

export default function DashboardView({ stats, enrollmentBreakdown, recentEnrollments }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const statCards = [
    { title: "Users", value: stats.users, icon: GroupRoundedIcon, color: "warning" },
    { title: "Courses", value: stats.courses, icon: MenuBookRoundedIcon, color: "primary" },
    { title: "Enrollments", value: stats.enrollments, icon: AssignmentIndRoundedIcon, color: "info" },
    { title: "Instructors", value: stats.instructors, icon: SchoolRoundedIcon, color: "secondary" },
    {
      title: `Revenue · ${stats.paidOrders} paid orders`,
      value: currency.format(stats.revenue),
      icon: PaymentsRoundedIcon,
      color: "success",
    },
  ];

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 0.5 }}>
        Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: { xs: 3, md: 4 } }}>
        Live data from the SkillBridge API.
      </Typography>

      <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ mb: { xs: 3, md: 4 } }}>
        {statCards.map((card) => (
          <Grid key={card.title} size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
            <StatCard {...card} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={{ xs: 2, sm: 3 }}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ height: "100%" }}>
            <CardHeader title="Enrollments by status" />
            <Box sx={{ px: { xs: 1, sm: 2 }, pb: 2, overflowX: "auto" }}>
              <BarChart
                height={isMobile ? 220 : 280}
                series={[
                  {
                    data: enrollmentBreakdown.map((e) => e.count),
                    label: "Enrollments",
                    color: "#00A76F",
                  },
                ]}
                xAxis={[{ data: enrollmentBreakdown.map((e) => e.status), scaleType: "band" }]}
                grid={{ horizontal: true }}
              />
            </Box>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Card sx={{ height: "100%" }}>
            <CardHeader title="Recent enrollments" />
            <TableContainer sx={{ maxWidth: "100%" }}>
              <Table size="small" sx={{ minWidth: 480 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Student</TableCell>
                    <TableCell>Course</TableCell>
                    <TableCell align="right">Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentEnrollments.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3}>
                        <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                          No enrollments yet.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                  {recentEnrollments.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell>
                        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                          <Avatar
                            sx={{
                              width: 28,
                              height: 28,
                              fontSize: 12,
                              bgcolor: "grey.300",
                              color: "grey.800",
                              flexShrink: 0,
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
                      <TableCell sx={{ maxWidth: 160 }}>
                        <Typography variant="body2" noWrap>
                          {row.course_title}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <StatusChip status={row.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
