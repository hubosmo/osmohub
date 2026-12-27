"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PartyPopper } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ConfeteEBrilhos, EnfeitesDeCiencia } from "@/components/student/conquistas/EfeitosDeVitoria";
import { TrofeuAnimado } from "@/components/student/conquistas/TrofeuAnimado";
import { BolhasSubindo } from "@/components/student/QuizResultadoVisual";
import { useIsClient } from "@/hooks/useIsClient";
import { useLocalStorageValue } from "@/hooks/useStoredValue";
import { tocarSomQuandoPuder } from "@/lib/sons";

// Comemora o acesso recém-liberado, uma vez por liberação neste aparelho. `marca` muda quando há liberação ou renovação
export function FelicitacionDeCompra({ marca, materias, vence }: { marca: string; materias: string[]; vence: string }) {
  const router = useRouter();
  const isClient = useIsClient();
  const [vista, setVista] = useLocalStorageValue("acceso_celebrado");
  const aberto = isClient && vista !== marca;

  useEffect(() => {
    if (aberto) return tocarSomQuandoPuder("vitoria");
  }, [aberto]);

  function fechar() {
    setVista(marca);
  }

  return (
    <>
      <Modal
        open={aberto}
        onClose={fechar}
        label="Tu acceso está activo"
        maxWidth="max-w-md"
        zIndex={60}
        blurBackdrop
        corDoFundo="rgba(0,0,0,0.75)"
        containerClassName="items-start pt-20 [@media(max-height:600px)]:overflow-y-auto"
        panelClassName="relative my-auto !rounded-3xl"
        panelStyle={{ border: "1px solid var(--accent)", boxShadow: "0 0 50px color-mix(in srgb, var(--accent) 45%, transparent)" }}
      >
        <EnfeitesDeCiencia />
        <div className="relative px-5 pb-6 text-center">
          <div className="-mt-16 flex justify-center">
            <TrofeuAnimado nivel="hito" />
          </div>
          <h2 className="mt-2 text-2xl font-extrabold" style={{ color: "var(--text-primary)" }}>
            ¡<span style={{ color: "var(--accent)" }}>Felicitaciones</span>!
          </h2>
          <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
            Ya tienes acceso a <strong style={{ color: "var(--text-primary)" }}>{materias.join(" y ")}</strong> hasta el {vence}. ¡Mucho éxito!
          </p>
          <button
            type="button"
            onClick={() => { fechar(); router.push("/dashboard"); }}
            className="btn-capa btn-jogo mb-1.5 mt-5 flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-base font-extrabold text-white"
          >
            <PartyPopper className="h-5 w-5" aria-hidden="true" /> ¡A estudiar!
          </button>
        </div>
        <ConfeteEBrilhos nivel="hito" />
      </Modal>
      {aberto && <BolhasSubindo />}
    </>
  );
}
