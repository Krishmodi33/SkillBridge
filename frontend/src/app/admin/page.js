import { adminGet, adminCount, adminSum } from "@/lib/adminApi";
import DashboardView from "@/components/admin/DashboardView";
import ErrorNote from "@/components/admin/ErrorNote";

const ENROLLMENT_STATUSES = ["PENDING", "ACTIVE", "COMPLETED", "CANCELLED", "REFUNDED"];

export default async function AdminDashboardPage() {
  try {
    const [usersCount, coursesCount, instructorsCount, enrollmentCounts, revenue, recent] =
      await Promise.all([
        adminCount("/api/accounts/users/"),
        adminCount("/api/catalog/courses/"),
        adminCount("/api/instructors/instructors/"),
        Promise.all(
          ENROLLMENT_STATUSES.map((status) =>
            adminCount(`/api/enrollments/enrollments/?status=${status}`)
          )
        ),
        adminSum("/api/payments/payments/?status=SUCCESS", { field: "amount" }),
        adminGet("/api/enrollments/enrollments/?page_size=8&ordering=-created_at"),
      ]);

    const enrollmentBreakdown = ENROLLMENT_STATUSES.map((status, i) => ({
      status,
      count: enrollmentCounts[i],
    }));
    const totalEnrollments = enrollmentCounts.reduce((a, b) => a + b, 0);

    return (
      <DashboardView
        stats={{
          users: usersCount,
          courses: coursesCount,
          instructors: instructorsCount,
          enrollments: totalEnrollments,
          revenue: revenue.total,
          paidOrders: revenue.count,
        }}
        enrollmentBreakdown={enrollmentBreakdown}
        recentEnrollments={recent.results ?? []}
      />
    );
  } catch (err) {
    return <ErrorNote title="Couldn't load dashboard data." error={err} />;
  }
}
