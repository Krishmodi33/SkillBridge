import { adminGet } from "@/lib/adminApi";
import PaymentsTable from "@/components/admin/PaymentsTable";
import ErrorNote from "@/components/admin/ErrorNote";

const PAGE_SIZE = 10;

export default async function AdminPaymentsPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page) || 1);

  let data = null;
  let error = null;
  try {
    data = await adminGet(
      `/api/payments/payments/?page=${page}&page_size=${PAGE_SIZE}&ordering=-created_at`
    );
  } catch (err) {
    error = err;
  }

  if (error) return <ErrorNote title="Couldn't load payments." error={error} />;
  return <PaymentsTable rows={data.results} count={data.count} page={page} pageSize={PAGE_SIZE} />;
}
