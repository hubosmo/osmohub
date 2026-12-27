// Ligação entre as telas do aluno e o comemorador de conquistas (ADR 0048). Só no navegador.
export const EVENTO_PROGRESSO = "osmo:progresso";
const EVENTO_OCUPADO = "osmo:ocupado";

// Quem está no meio de algo que não pode ser interrompido (vídeo tocando, cuestionario em andamento)
const ocupados = new Set<string>();

export function avisarProgresso(): void {
  window.dispatchEvent(new Event(EVENTO_PROGRESSO));
}

export function marcarOcupado(quem: "video" | "quiz", ocupado: boolean): void {
  if (ocupado === ocupados.has(quem)) return;
  if (ocupado) ocupados.add(quem);
  else ocupados.delete(quem);
  window.dispatchEvent(new Event(EVENTO_OCUPADO));
}

export function estaOcupado(): boolean {
  return ocupados.size > 0;
}

export function assinarOcupado(aoMudar: () => void): () => void {
  window.addEventListener(EVENTO_OCUPADO, aoMudar);
  return () => window.removeEventListener(EVENTO_OCUPADO, aoMudar);
}
