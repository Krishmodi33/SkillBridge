import { adminGet, adminGetAll } from "@/lib/adminApi";
import { RESOURCES, toOptions } from "@/lib/adminResources";
import SectionsTable from "@/components/admin/SectionsTable";
import ErrorNote from "@/components/admin/ErrorNote";

const PAGE_SIZE = 20;

export default async function AdminSectionsPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page) || 1);

  let data = null;
  let courseTitleById = null;
  let courseOptions = null;
  let error = null;
  try {
    const [sectionsPage, courses] = await Promise.all([
      adminGet(`/api/coursecontent/sections/?page=${page}&page_size=${PAGE_SIZE}`),
      adminGetAll("/api/catalog/courses/"),
    ]);
    data = sectionsPage;
    courseTitleById = Object.fromEntries(courses.map((c) => [c.id, c.title]));
    courseOptions = toOptions(courses, RESOURCES.courses);
  } catch (err) {
    error = err;
  }

  if (error) return <ErrorNote title="Couldn't load sections." error={error} />;
  return (
    <SectionsTable
      rows={data.results}
      count={data.count}
      page={page}
      pageSize={PAGE_SIZE}
      fkOptions={{ courses: courseOptions }}
      courseTitleById={courseTitleById}
    />
  );
}
