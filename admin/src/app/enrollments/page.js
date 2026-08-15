import { adminGet } from "@/lib/adminApi";
import EnrollmentsTable from "@/components/admin/EnrollmentsTable";
import ErrorNote from "@/components/admin/ErrorNote";

const PAGE_SIZE = 10;

export default async function AdminEnrollmentsPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page) || 1);

  let data = null;
  let error = null;
  try {
    data = await adminGet(
      `/api/enrollments/enrollments/?page=${page}&page_size=${PAGE_SIZE}&ordering=-created_at`
    );
  } catch (err) {
    error = err;
  }

  if (error) return <ErrorNote title="Couldn't load enrollments." error={error} />;
  return <EnrollmentsTable rows={data.results} count={data.count} page={page} pageSize={PAGE_SIZE} />;
}
