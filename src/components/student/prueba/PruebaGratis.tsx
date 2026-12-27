"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Clock, Lock } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { pulsoDePrueba } from "@/lib/actions/prueba";
import { assinarOcupado, estaOcupado } from "@/lib/conquistas-cliente";
import { AVISO_FINAL_SEG, INTERVALO_DO_PULSO_SEG } from "@/lib/prueba";
import { BotonInscribirse } from "./BotonInscribirse";

// Contador da prova gratuita e o convite quando ela acaba. Fica no layout do aluno, só para quem está em prova.
export function PruebaGratis({ inicial }: { inicial: number }) {
  const router = useRouter();
  const [restante, setRestante] = useState(inicial);
  const [fechado, setFechado] = useState(false);
  // Não interrompe cuestionario em andamento nem vídeo tocando
  const ocupado = useSyncExternalStore(assinarOcupado, estaOcupado, () => false);
  const acabou = restante <= 0;
  // Na página dos planos o convite já está na tela
  const nosPlanos = usePathname() === "/planes";

  useEffect(() => {
    // Só conta com a aba à vista
    const pulsar = () => {
      void pulsoDePrueba().then((r) => { if (r !== null) setRestante(r); }).catch(() => {});
    };
    const aoMudar = () => pulsar();
    pulsar();
    const relogio = setInterval(() => { if (document.visibilityState === "visible") pulsar(); }, INTERVALO_DO_PULSO_SEG * 1000);
    document.addEventListener("visibilitychange", aoMudar);
    return () => {
      clearInterval(relogio);
      document.removeEventListener("visibilitychange", aoMudar);
    };
  }, []);

  function fechar() {
    setFechado(true);
    router.refresh();
  }

  const minutos = Math.ceil(restante / 60);
  const noFim = restante <= AVISO_FINAL_SEG;

  return (
    <>
      {!acabou && !nosPlanos && (
        <Link
          href="/planes"
          role="status"
          className={`fixed bottom-3 left-3 z-40 flex items-center gap-1.5 rounded-full border bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-bold no-underline shadow-lg ${noFim ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--border)] text-[var(--text-secondary)]"}`}
        >
          <Clock className={`h-3.5 w-3.5 ${noFim ? "motion-safe:animate-pulse" : ""}`} aria-hidden="true" />
          {noFim ? `Tu prueba termina en ${minutos} min` : `Prueba gratuita · ${minutos} min`}
        </Link>
      )}
      <Modal open={acabou && !fechado && !ocupado && !nosPlanos} onClose={fechar} label="Tu prueba gratuita terminó" maxWidth="max-w-sm" zIndex={55} blurBackdrop>
        <div className="flex flex-col items-center gap-3 px-6 py-8 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--accent)]">
            <Lock className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
          </span>
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>Tu prueba gratuita terminó</h2>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>¿Te gustó? Inscríbete y continúa donde lo dejaste: tu progreso quedó guardado.</p>
          <BotonInscribirse />
          <button type="button" onClick={fechar} className="btn-capa rounded-full border border-[var(--border)] px-4 py-2 text-xs font-bold" style={{ color: "var(--text-secondary)" }}>Ahora no</button>
        </div>
      </Modal>
    </>
  );
}
