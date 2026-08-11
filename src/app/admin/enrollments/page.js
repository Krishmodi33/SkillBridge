import { adminGet } from "@/lib/adminApi";
import EnrollmentsTable from "@/components/admin/EnrollmentsTable";
import ErrorNote from "@/components/admin/ErrorNote";

const PAGE_SIZE = 10;

export default async function AdminEnrollmentsPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page) || 1);

  try {
    const data = await adminGet(
      `/api/enrollments/enrollments/?page=${page}&page_size=${PAGE_SIZE}&ordering=-created_at`
    );
    return (
      <EnrollmentsTable rows={data.results} count={data.count} page={page} pageSize={PAGE_SIZE} />
    );
  } catch (err) {
    return <ErrorNote title="Couldn't load enrollments." error={err} />;
  }
}
