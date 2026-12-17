// Tipos de vídeo complementar do tema, mostrados ao aluno ao lado do vídeo principal.
// Um de cada tipo por tema (índice único em videos_extras). Para um tipo novo, basta incluí-lo aqui.
export const TIPOS_VIDEO_EXTRA = {
  animada: "Clase animada",
  refuerzo: "Clase de refuerzo",
} as const;

export type TipoVideoExtra = keyof typeof TIPOS_VIDEO_EXTRA;

export function ehTipoVideoExtra(valor: string): valor is TipoVideoExtra {
  return Object.prototype.hasOwnProperty.call(TIPOS_VIDEO_EXTRA, valor);
}

// Nome curto, para o selo dos cards de tema
export const ROTULO_CURTO_VIDEO_EXTRA: Record<TipoVideoExtra, string> = { animada: "Animada", refuerzo: "Refuerzo" };

// Nome do tipo para mostrar; um tipo desconhecido (gravado por uma versão futura) cai num nome genérico
export function rotuloDoVideoExtra(tipo: string): string {
  return ehTipoVideoExtra(tipo) ? TIPOS_VIDEO_EXTRA[tipo] : "Clase extra";
}
