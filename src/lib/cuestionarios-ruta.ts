import { compararRuta } from "@/lib/ruta";
import { PONTUACAO_APROVACAO } from "@/lib/progresso";
import type { Cuestionario } from "@/lib/db/cuestionarios";
import type { ResumoTentativas } from "@/lib/db/tentativas";

// «Ruta» de cuestionarios: a ordem da estrutura (curso, UP, matéria, tema), usando o primeiro tema de cada cuestionario

export function ordenarPorRuta(cuestionarios: Cuestionario[]): Cuestionario[] {
  return [...cuestionarios].sort((x, y) => compararRuta(x.temas[0]?.ordemRuta ?? [], y.temas[0]?.ordemRuta ?? []) || x.titulo.localeCompare(y.titulo, "es", { numeric: true }));
}

const aprobado = (resumo?: ResumoTentativas) => (resumo?.melhor ?? -1) >= PONTUACAO_APROVACAO;

// O último cuestionario feito (pela data da tentativa mais recente), o mais recente ainda não aprobado (para repasar) e o
// que segue na ruta: o primeiro ainda não aprobado depois do último; se não houver, volta ao começo da ruta. Sem histórico,
// o primeiro da ruta. O cuestionario só é gravado ao terminar, então «para repasar» é o feito com nota abaixo da aprovação
export function elegirSeguimiento(cuestionarios: Cuestionario[], resumos: Record<string, ResumoTentativas>) {
  const ruta = ordenarPorRuta(cuestionarios);
  const hechos = ruta.filter((c) => resumos[c.id]);
  const ultimo = hechos.sort((a, b) => resumos[b.id].ultimaEm.localeCompare(resumos[a.id].ultimaEm))[0] ?? null;

  const repasar = hechos.find((c) => c.id !== ultimo?.id && !aprobado(resumos[c.id])) ?? null;

  const desde = ultimo ? ruta.findIndex((c) => c.id === ultimo.id) + 1 : 0;
  const candidatos = [...ruta.slice(desde), ...ruta.slice(0, desde)].filter((c) => c.id !== ultimo?.id && c.id !== repasar?.id);
  const siguiente = candidatos.find((c) => !aprobado(resumos[c.id])) ?? null;
  return { ultimo, repasar, siguiente };
}
