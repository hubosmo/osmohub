"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CampoBuscaMateria } from "@/components/admin/CampoBuscaMateria";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { importarDaMateria } from "@/lib/actions/content-importar-materia";
import type { MateriaImportavel } from "@/lib/db/materias-importaveis";

// Para uma matéria que já existe: traz a cor e os fundos de outra, sem subir as imagens de novo.
// O nome, a descrição e a capa quadrada não mudam.
export function ImportarDeMateria({ areaId, temFundos }: { areaId: string; temFundos: boolean }) {
  const router = useRouter();
  const [busca, setBusca] = useState("");
  const [escolhida, setEscolhida] = useState<MateriaImportavel | null>(null);
  const [aviso, setAviso] = useState<{ texto: string; erro: boolean } | null>(null);
  const [importando, iniciar] = useTransition();

  function importar() {
    if (!escolhida) return;
    iniciar(async () => {
      try {
        const { falhas } = await importarDaMateria(areaId, escolhida.id);
        setAviso(falhas > 0
          ? { texto: `Listo, pero ${falhas} imagen(es) no se pudieron copiar. Súbelas desde «Fondos de pantalla».`, erro: true }
          : { texto: "Listo: se copiaron el color y los fondos.", erro: false });
        setEscolhida(null);
        setBusca("");
        router.refresh();
      } catch (e) {
        setAviso({ texto: e instanceof Error ? e.message : "No se pudo importar. Intenta de nuevo.", erro: true });
      }
    });
  }

  return (
    <div className="rounded-xl p-5 mt-4" style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" }}>
      <p className="text-xs font-medium mb-1" style={{ color: "var(--text-muted)" }}>Importar de otra materia</p>
      <p className="text-[11px] mb-3" style={{ color: "var(--text-muted)" }}>
        Copia el color y los fondos de una materia ya configurada en otra UP. No cambia el nombre, la descripción ni la portada.
      </p>
      <div className="flex">
        <CampoBuscaMateria
          value={busca}
          onChange={(texto) => { setBusca(texto); setAviso(null); }}
          onEscolher={(m) => { setEscolhida(m); setBusca(m.nome); }}
          excluirAreaId={areaId}
          placeholder="Escribe para buscar, por ejemplo «Biolo»…"
          disabled={importando}
          className="h-9 w-full rounded-lg px-3 text-sm outline-none"
          style={{ backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
        />
      </div>

      {escolhida && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p className="flex-1 text-xs" style={{ color: "var(--text-secondary)" }}>
            Se copiarán el color y los fondos de <strong>{escolhida.nome} · {escolhida.up}</strong>.
            {temFundos && " Esto reemplaza los fondos actuales."}
          </p>
          <LoadingButton onClick={importar} loading={importando} loadingText="Importando…" className="w-auto px-4 py-1.5 text-xs">
            Importar
          </LoadingButton>
          <LoadingButton variant="secondary" onClick={() => { setEscolhida(null); setBusca(""); }} disabled={importando} className="w-auto px-4 py-1.5 text-xs">
            Cancelar
          </LoadingButton>
        </div>
      )}
      {aviso && <p className="mt-3 text-xs" style={{ color: aviso.erro ? "var(--error)" : "var(--text-secondary)" }}>{aviso.texto}</p>}
    </div>
  );
}
