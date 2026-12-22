import { PONTUACAO_APROVACAO } from "@/lib/progresso";
import type { Cuestionario } from "@/lib/db/cuestionarios";
import type { ResumoTentativas } from "@/lib/db/tentativas";

// «Ruta» de cuestionarios: a ordem da estrutura (curso, UP, matéria, tema), usando o primeiro tema de cada cuestionario

function comparar(a: number[], b: number[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

export function ordenarPorRuta(cuestionarios: Cuestionario[]): Cuestionario[] {
  return [...cuestionarios].sort((x, y) => comparar(x.temas[0]?.ordemRuta ?? [], y.temas[0]?.ordemRuta ?? []) || x.titulo.localeCompare(y.titulo, "es", { numeric: true }));
}

const aprobado = (resumo?: ResumoTentativas) => (resumo?.melhor ?? -1) >= PONTUACAO_APROVACAO;

// O último cuestionario feito (pela data da tentativa mais recente) e o que segue na ruta: o primeiro ainda não
// aprobado depois dele; se não houver, volta ao começo da ruta. Sem histórico, o primeiro da ruta
export function elegirSeguimiento(cuestionarios: Cuestionario[], resumos: Record<string, ResumoTentativas>) {
  const ruta = ordenarPorRuta(cuestionarios);
  const hechos = ruta.filter((c) => resumos[c.id]);
  const ultimo = hechos.sort((a, b) => resumos[b.id].ultimaEm.localeCompare(resumos[a.id].ultimaEm))[0] ?? null;

  const desde = ultimo ? ruta.findIndex((c) => c.id === ultimo.id) + 1 : 0;
  const candidatos = [...ruta.slice(desde), ...ruta.slice(0, desde)].filter((c) => c.id !== ultimo?.id);
  const siguiente = candidatos.find((c) => !aprobado(resumos[c.id])) ?? null;
  return { ultimo, siguiente };
}
