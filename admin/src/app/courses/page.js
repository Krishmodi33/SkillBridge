import { adminGet, adminGetAll } from "@/lib/adminApi";
import { RESOURCES, toOptions } from "@/lib/adminResources";
import CoursesTable from "@/components/admin/CoursesTable";
import ErrorNote from "@/components/admin/ErrorNote";

const PAGE_SIZE = 10;

export default async function AdminCoursesPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page) || 1);

  let data = null;
  let fkOptions = null;
  let error = null;
  try {
    const [coursesPage, categories, instructors] = await Promise.all([
      adminGet(`/api/catalog/courses/?page=${page}&page_size=${PAGE_SIZE}&ordering=-created_at`),
      adminGetAll("/api/catalog/categories/"),
      adminGetAll("/api/instructors/instructors/"),
    ]);
    data = coursesPage;
    fkOptions = {
      categories: toOptions(categories, RESOURCES.categories),
      instructors: toOptions(instructors, RESOURCES.instructors),
    };
  } catch (err) {
    error = err;
  }

  if (error) return <ErrorNote title="Couldn't load courses." error={error} />;
  return (
    <CoursesTable
      rows={data.results}
      count={data.count}
      page={page}
      pageSize={PAGE_SIZE}
      fkOptions={fkOptions}
    />
  );
}
