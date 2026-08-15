import { adminGet } from "@/lib/adminApi";
import CategoriesTable from "@/components/admin/CategoriesTable";
import ErrorNote from "@/components/admin/ErrorNote";

const PAGE_SIZE = 12;

export default async function AdminCategoriesPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page) || 1);

  let data = null;
  let error = null;
  try {
    data = await adminGet(
      `/api/catalog/categories/?page=${page}&page_size=${PAGE_SIZE}&ordering=name`
    );
  } catch (err) {
    error = err;
  }

  if (error) return <ErrorNote title="Couldn't load categories." error={error} />;
  return <CategoriesTable rows={data.results} count={data.count} page={page} pageSize={PAGE_SIZE} />;
}
