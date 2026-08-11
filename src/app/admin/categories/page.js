import { adminGet } from "@/lib/adminApi";
import CategoriesTable from "@/components/admin/CategoriesTable";
import ErrorNote from "@/components/admin/ErrorNote";

const PAGE_SIZE = 12;

export default async function AdminCategoriesPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page) || 1);

  try {
    const data = await adminGet(
      `/api/catalog/categories/?page=${page}&page_size=${PAGE_SIZE}&ordering=name`
    );
    return <CategoriesTable rows={data.results} count={data.count} page={page} pageSize={PAGE_SIZE} />;
  } catch (err) {
    return <ErrorNote title="Couldn't load categories." error={err} />;
  }
}
