"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Camera, Loader2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { quitarFotoAction, subirFotoAction } from "@/lib/actions/cuenta-foto";
import { recortarFotoDePerfil } from "@/lib/comprimir-imagem";
import { Dica } from "@/components/ui/Dica";

const MAXIMO_ORIGINAL = 15 * 1024 * 1024;

export function FotoForm({ nombre, foto, tieneFotoPropia }: { nombre: string; foto: string | null; tieneFotoPropia: boolean }) {
  const entrada = useRef<HTMLInputElement>(null);
  const [erro, setErro] = useState("");
  const [enviando, startTransition] = useTransition();
  const router = useRouter();

  function terminar(r: { error?: string }, mensaje: string) {
    if (r.error) { setErro(r.error); return; }
    toast.success(mensaje);
    router.refresh();
  }

  function elegir(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    e.target.value = ""; // escolher o mesmo arquivo de novo volta a disparar
    if (!arquivo) return;
    setErro("");
    if (arquivo.size > MAXIMO_ORIGINAL) { setErro("La imagen es muy grande (máximo 15 MB)."); return; }
    startTransition(async () => {
      const leve = await recortarFotoDePerfil(arquivo);
      if (!leve) { setErro("No pudimos abrir esa imagen. Prueba con un JPG o PNG."); return; }
      const fd = new FormData();
      fd.set("foto", leve);
      terminar(await subirFotoAction(fd), "Foto actualizada");
    });
  }

  return (
    <div className="flex w-20 shrink-0 flex-col items-center gap-1.5">
      <input ref={entrada} type="file" accept="image/jpeg,image/png,image/webp" onChange={elegir} className="sr-only" aria-label="Elegir foto" tabIndex={-1} />
      <Dica texto={tieneFotoPropia ? "Cambiar foto" : "Subir foto"}>
        <button type="button" disabled={enviando} aria-busy={enviando} onClick={() => entrada.current?.click()} aria-label={tieneFotoPropia ? "Cambiar foto" : "Subir foto"} className="group relative cursor-pointer rounded-full disabled:cursor-wait">
          <Avatar nombre={nombre} foto={foto} className="h-20 w-20 text-2xl transition group-hover:brightness-110" />
          <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border" style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)" }}>
            {enviando ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Camera className="h-3.5 w-3.5" aria-hidden="true" />}
          </span>
        </button>
      </Dica>
      {tieneFotoPropia && (
        <button type="button" disabled={enviando} onClick={() => startTransition(async () => terminar(await quitarFotoAction(), "Foto quitada"))} className="cursor-pointer text-xs font-semibold underline underline-offset-2 disabled:opacity-50" style={{ color: "var(--text-muted)" }}>
          Quitar
        </button>
      )}
      {erro && <p role="alert" className="text-center text-xs" style={{ color: "var(--error)" }}>{erro}</p>}
    </div>
  );
}
