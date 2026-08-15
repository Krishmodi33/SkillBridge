import { adminGet, adminGetAll } from "@/lib/adminApi";
import { RESOURCES, toOptions } from "@/lib/adminResources";
import LessonsTable from "@/components/admin/LessonsTable";
import ErrorNote from "@/components/admin/ErrorNote";

const PAGE_SIZE = 20;

export default async function AdminLessonsPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page) || 1);

  let data = null;
  let sectionById = null;
  let courseTitleById = null;
  let sectionOptionRows = null;
  let error = null;
  try {
    const [lessonsPage, sections, courses] = await Promise.all([
      adminGet(`/api/coursecontent/lessons/?page=${page}&page_size=${PAGE_SIZE}`),
      adminGetAll("/api/coursecontent/sections/"),
      adminGetAll("/api/catalog/courses/"),
    ]);
    data = lessonsPage;
    courseTitleById = Object.fromEntries(courses.map((c) => [c.id, c.title]));
    sectionById = Object.fromEntries(sections.map((s) => [s.id, s]));

    // Section titles repeat across courses ("Introduction"), so the dropdown
    // and table both need the course folded in to stay unambiguous.
    sectionOptionRows = sections.map((s) => ({
      ...s,
      title: `${courseTitleById[s.course] || `Course #${s.course}`} › ${s.title}`,
    }));
  } catch (err) {
    error = err;
  }

  if (error) return <ErrorNote title="Couldn't load lessons." error={error} />;
  return (
    <LessonsTable
      rows={data.results}
      count={data.count}
      page={page}
      pageSize={PAGE_SIZE}
      fkOptions={{ sections: toOptions(sectionOptionRows, RESOURCES.sections) }}
      sectionById={sectionById}
      courseTitleById={courseTitleById}
    />
  );
}
