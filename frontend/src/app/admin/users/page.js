import { adminGet } from "@/lib/adminApi";
import UsersTable from "@/components/admin/UsersTable";
import ErrorNote from "@/components/admin/ErrorNote";

const PAGE_SIZE = 10;

export default async function AdminUsersPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page) || 1);

  try {
    const data = await adminGet(
      `/api/accounts/users/?page=${page}&page_size=${PAGE_SIZE}&ordering=-date_joined`
    );
    return <UsersTable rows={data.results} count={data.count} page={page} pageSize={PAGE_SIZE} />;
  } catch (err) {
    return <ErrorNote title="Couldn't load users." error={err} />;
  }
}
