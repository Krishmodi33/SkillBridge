import { adminGet } from "@/lib/adminApi";
import InstructorsTable from "@/components/admin/InstructorsTable";
import ErrorNote from "@/components/admin/ErrorNote";

const PAGE_SIZE = 12;

export default async function AdminInstructorsPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page) || 1);

  try {
    const data = await adminGet(
      `/api/instructors/instructors/?page=${page}&page_size=${PAGE_SIZE}&ordering=full_name`
    );
    return (
      <InstructorsTable rows={data.results} count={data.count} page={page} pageSize={PAGE_SIZE} />
    );
  } catch (err) {
    return <ErrorNote title="Couldn't load instructors." error={err} />;
  }
}
