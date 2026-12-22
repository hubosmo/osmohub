import { getMeuProgresso } from "@/lib/db/meu-progresso";
import { ProgresoResumen } from "@/components/student/ProgresoResumen";

// Busca o progresso do curso por conta própria: dentro de <Suspense>, o painel aparece sem esperar por essa conta
export async function ProgresoDoPainel({ userId, cursoSlug }: { userId: string; cursoSlug: string }) {
  const [progreso] = await getMeuProgresso(userId, cursoSlug).catch(() => []);
  return progreso ? <ProgresoResumen progreso={progreso} /> : null;
}
