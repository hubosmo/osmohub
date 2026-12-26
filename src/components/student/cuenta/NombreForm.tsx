"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { guardarNombreAction } from "@/lib/actions/cuenta";

export function NombreForm({ nombreActual, onCerrar }: { nombreActual: string; onCerrar: () => void }) {
  const [nombre, setNombre] = useState(nombreActual);
  const [erro, setErro] = useState("");
  const [guardando, startTransition] = useTransition();
  const router = useRouter();
  const sinCambios = nombre.trim() === nombreActual;

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (guardando || sinCambios) return;
    setErro("");
    startTransition(async () => {
      const r = await guardarNombreAction(nombre);
      if (r.error) { setErro(r.error); return; }
      toast.success("Nombre actualizado");
      router.refresh();
      onCerrar();
    });
  }

  return (
    <form onSubmit={guardar} className="flex flex-col gap-2">
      <label htmlFor="nombre" className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>Nombre para mostrar</label>
      <input
        id="nombre"
        autoFocus
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onCerrar()}
        maxLength={60}
        autoComplete="name"
        className="w-full min-w-0 rounded-lg border px-3 py-2 text-sm sm:max-w-sm"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)" }}
      />
      <div className="flex items-center gap-3">
        {!sinCambios && <LoadingButton type="submit" loading={guardando} loadingText="Guardando…" className="w-auto px-5 py-2 text-xs">Guardar</LoadingButton>}
        <button type="button" onClick={onCerrar} disabled={guardando} className="cursor-pointer py-2 text-xs font-semibold underline underline-offset-2" style={{ color: "var(--text-secondary)" }}>
          Cancelar
        </button>
      </div>
      {erro && <p role="alert" className="text-xs" style={{ color: "var(--error)" }}>{erro}</p>}
    </form>
  );
}
