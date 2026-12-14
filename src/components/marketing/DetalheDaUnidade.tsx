import Link from "next/link";
import { X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { fonteCapa } from "@/components/student/fonte-capa";
import { nomeDoNivel } from "@/lib/brand";
import type { UnidadePublica } from "@/lib/db/portada";

// Popup de uma unidade: a situação problema e o que ela tem
export function DetalheDaUnidade({ unidade, materia, aberto, onFechar }: { unidade: UnidadePublica | null; materia: string; aberto: boolean; onFechar: () => void }) {
  return (
    <Modal open={aberto} onClose={onFechar} label={unidade?.nome ?? materia} maxWidth="max-w-lg" blurBackdrop>
      {unidade && (
        <div className="relative max-h-[85dvh] overflow-y-auto p-6">
          <button type="button" onClick={onFechar} aria-label="Cerrar" className="absolute right-4 top-4 cursor-pointer p-1 transition-opacity hover:opacity-70" style={{ color: "var(--text-muted)" }}>
            <X size={18} />
          </button>
          <p className="pr-8 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>{materia}</p>
          <h3 className={`${fonteCapa.className} mt-1 text-4xl`} style={{ color: "var(--text-primary)" }}>{unidade.nome}</h3>

          {unidade.publicado ? (
            <>
              {unidade.descricao && (
                <p className="mt-4 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{unidade.descricao}</p>
              )}
              {unidade.areas.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {unidade.areas.map((area) => (
                    <li key={area.id} className="canto-pilula rounded-lg border px-3 py-1.5 text-xs font-semibold" style={{ borderColor: area.cor_destaque ?? "var(--border)", color: "var(--text-primary)" }}>
                      {area.nome} · {area._count.topicos === 0 ? "próximamente" : `${area._count.topicos} ${nomeDoNivel("topico", { quantidade: area._count.topicos, minusculo: true })}`}
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="mt-4 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>Estamos preparando este contenido. Muy pronto vas a poder estudiarlo aquí.</p>
          )}

          <Link href="/cadastro" className="btn-capa mt-6 block rounded-xl px-6 py-3 text-center text-sm font-bold uppercase tracking-wide text-white transition-opacity hover:opacity-90" style={{ backgroundColor: "var(--accent)" }}>
            Empezar gratis
          </Link>
        </div>
      )}
    </Modal>
  );
}
