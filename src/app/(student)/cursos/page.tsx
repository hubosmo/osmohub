import { getDashboardCursos } from "@/lib/db/cursos";
import { TodosCursos } from "@/components/student/TodosCursos";
import { nomeDoNivel } from "@/lib/brand";

export const metadata = { title: nomeDoNivel("curso", { plural: true }) };

export default async function CursosPage() {
  const cursos = await getDashboardCursos().catch(() => []);
  return (
    <div className="-mx-4 lg:-mx-8 -mt-6">
      <TodosCursos cursos={cursos} />
    </div>
  );
}
