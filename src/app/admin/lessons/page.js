import { adminGet, adminGetAll } from "@/lib/adminApi";
import { RESOURCES, toOptions } from "@/lib/adminResources";
import LessonsTable from "@/components/admin/LessonsTable";
import ErrorNote from "@/components/admin/ErrorNote";

const PAGE_SIZE = 20;

export default async function AdminLessonsPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page) || 1);

  try {
    const [data, sections, courses] = await Promise.all([
      adminGet(`/api/coursecontent/lessons/?page=${page}&page_size=${PAGE_SIZE}`),
      adminGetAll("/api/coursecontent/sections/"),
      adminGetAll("/api/catalog/courses/"),
    ]);

    const courseTitleById = Object.fromEntries(courses.map((c) => [c.id, c.title]));
    const sectionById = Object.fromEntries(sections.map((s) => [s.id, s]));

    // Section titles repeat across courses ("Introduction"), so the dropdown
    // and table both need the course folded in to stay unambiguous.
    const sectionOptionRows = sections.map((s) => ({
      ...s,
      title: `${courseTitleById[s.course] || `Course #${s.course}`} › ${s.title}`,
    }));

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
  } catch (err) {
    return <ErrorNote title="Couldn't load lessons." error={err} />;
  }
}
