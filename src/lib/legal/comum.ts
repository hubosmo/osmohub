import { MARCA } from "@/lib/brand";

// Textos legais das páginas /terminos e /privacidad (ADR 0043). São um rascunho: revisar com um advogado
// antes de começar a cobrar.

export interface SecaoLegal {
  titulo: string;
  paragrafos?: string[];
  itens?: string[];
  fecho?: string;
}

export interface DocumentoLegal {
  titulo: string;
  intro: string;
  secoes: SecaoLegal[];
}

export const ATUALIZADO_EM = "24 de diciembre de 2026";

// Canais publicados na página inicial da marca; sem nenhum, a frase genérica
function canais(): string {
  const contato = MARCA.portada.chamadaFinal?.contato;
  const lista = [
    contato?.email ? `el correo ${contato.email}` : null,
    contato?.whatsapp ? `WhatsApp al +${contato.whatsapp}` : null,
    contato?.instagram ? `Instagram (@${contato.instagram})` : null,
  ].filter(Boolean);
  return lista.length ? lista.join(" o ") : "los canales de contacto publicados en la plataforma";
}

export const CONTATO = canais();
