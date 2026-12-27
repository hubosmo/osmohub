import Link from "next/link";
import { Lock } from "lucide-react";
import { BotonInscribirse } from "./BotonInscribirse";

const TEXTOS = {
  prueba: { titulo: "Tu prueba gratuita terminó", texto: "Inscríbete para seguir estudiando. Tu progreso quedó guardado: continúas donde lo dejaste." },
  acceso: { titulo: "No tienes acceso a este contenido", texto: "Tu acceso venció o no incluye esta materia. Tu progreso está guardado." },
};

// No lugar do conteúdo: o servidor nem chega a entregá-lo
export function ContenidoBloqueado({ motivo }: { motivo: "prueba" | "acceso" }) {
  const { titulo, texto } = TEXTOS[motivo];
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--accent)] bg-[var(--bg-surface)]">
        <Lock className="h-7 w-7 text-[var(--accent)]" aria-hidden="true" />
      </span>
      <h1 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>{titulo}</h1>
      <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{texto}</p>
      <BotonInscribirse />
      <Link href="/dashboard" className="breadcrumb-link text-xs">Volver al inicio</Link>
    </div>
  );
}
