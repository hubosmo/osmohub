"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, X } from "lucide-react";
import { criarAreaContent } from "@/lib/actions/content-structure";
import { criarAreaDeMateria } from "@/lib/actions/content-importar-materia";
import { CampoBuscaMateria } from "./CampoBuscaMateria";

// «Nueva área» da árvore de conteúdo: nome livre (cria a matéria vazia) ou uma sugestão de matéria já configurada
// em outra UP (cria com o mesmo nome, cor e fundos).
export function NovaAreaForm({ disciplinaId, onCancel, placeholder, indent }: {
  disciplinaId: string;
  onCancel: () => void;
  placeholder: string;
  indent: number;
}) {
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [copiando, iniciar] = useTransition();

  return (
    <form action={criarAreaContent.bind(null, disciplinaId)} style={{ paddingLeft: indent }} className="py-1 pr-2">
      <div className="flex items-center gap-1">
        <CampoBuscaMateria
          name="nome"
          value={nome}
          onChange={setNome}
          onEscolher={(m) => {
            setErro(null);
            iniciar(async () => {
              try {
                await criarAreaDeMateria(disciplinaId, m.id);
              } catch (e) {
                // O redirect do servidor lança um erro especial que o Next trata sozinho: só mostra os erros de verdade
                if (e instanceof Error && !e.message.includes("NEXT_REDIRECT")) setErro(e.message);
                else throw e;
              }
            });
          }}
          placeholder={placeholder}
          autoFocus
          required
          disabled={copiando}
          className="h-7 w-full rounded px-2 text-xs outline-none"
          style={{ backgroundColor: "var(--bg-base)", border: "1px solid var(--accent)", color: "var(--text-primary)" }}
        />
        <button type="submit" disabled={copiando} aria-label="Crear" className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-white"
          style={{ backgroundColor: "var(--accent)" }}>
          {copiando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
        </button>
        <button type="button" onClick={onCancel} aria-label="Cancelar" className="flex h-7 w-7 shrink-0 items-center justify-center rounded"
          style={{ color: "var(--text-muted)" }}>
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      {erro && <p className="mt-1 text-[11px]" style={{ color: "var(--error)" }}>{erro}</p>}
    </form>
  );
}
