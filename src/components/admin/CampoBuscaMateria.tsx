"use client";

import { useId, useRef, useState, type CSSProperties } from "react";
import { buscarMateriasParaImportar } from "@/lib/actions/content-importar-materia";
import type { MateriaImportavel } from "@/lib/db/materias-importaveis";

type Props = {
  value: string;
  onChange: (texto: string) => void;
  onEscolher: (materia: MateriaImportavel) => void;
  // Matéria que está recebendo a cópia: não aparece como opção
  excluirAreaId?: string;
  name?: string;
  placeholder?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  style?: CSSProperties;
};

// Campo de texto que, ao digitar, sugere matérias já configuradas em outra UP (uma por nome, a mais antiga).
// Escolher uma sugestão chama `onEscolher`; digitar um nome novo e confirmar o formulário continua funcionando.
export function CampoBuscaMateria({ value, onChange, onEscolher, excluirAreaId, name, placeholder, autoFocus, disabled, required, className, style }: Props) {
  const [sugestoes, setSugestoes] = useState<MateriaImportavel[]>([]);
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(-1);
  const espera = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pedido = useRef(0);
  const listaId = useId();

  function aoDigitar(texto: string) {
    onChange(texto);
    setAtivo(-1);
    clearTimeout(espera.current);
    pedido.current += 1;
    const meu = pedido.current;
    if (texto.trim().length < 2) {
      setSugestoes([]);
      setAberto(false);
      return;
    }
    espera.current = setTimeout(async () => {
      try {
        const achadas = await buscarMateriasParaImportar(texto, excluirAreaId);
        // Resposta de uma busca antiga (o admin já digitou mais): descarta
        if (meu !== pedido.current) return;
        setSugestoes(achadas);
        setAberto(achadas.length > 0);
      } catch {
        setAberto(false);
      }
    }, 200);
  }

  function escolher(materia: MateriaImportavel) {
    setAberto(false);
    setSugestoes([]);
    onEscolher(materia);
  }

  function aoTeclar(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!aberto || sugestoes.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAtivo((i) => (i + 1) % sugestoes.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAtivo((i) => (i <= 0 ? sugestoes.length - 1 : i - 1));
    } else if (e.key === "Enter" && ativo >= 0) {
      e.preventDefault();
      escolher(sugestoes[ativo]);
    } else if (e.key === "Escape") {
      e.stopPropagation();
      setAberto(false);
    }
  }

  return (
    <div className="relative flex-1">
      <input
        name={name}
        value={value}
        onChange={(e) => aoDigitar(e.target.value)}
        onKeyDown={aoTeclar}
        onBlur={() => setAberto(false)}
        onFocus={() => sugestoes.length > 0 && setAberto(true)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        disabled={disabled}
        required={required}
        autoComplete="off"
        role="combobox"
        aria-expanded={aberto}
        aria-controls={listaId}
        aria-autocomplete="list"
        className={className}
        style={style}
      />
      {aberto && (
        <ul id={listaId} role="listbox" className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-lg py-1 shadow-lg"
          style={{ backgroundColor: "var(--bg-elevated)", border: "1px solid var(--border)" }}>
          {sugestoes.map((m, i) => (
            <li key={m.id} role="option" aria-selected={i === ativo}>
              {/* onMouseDown (e não onClick) para o clique valer antes de o campo perder o foco e fechar a lista */}
              <button type="button" onMouseDown={(e) => { e.preventDefault(); escolher(m); }}
                className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs"
                style={{ backgroundColor: i === ativo ? "var(--bg-surface)" : "transparent", color: "var(--text-primary)" }}>
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: m.cor ?? "var(--border)" }} />
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-medium">{m.nome}</span>
                  <span style={{ color: "var(--text-muted)" }}> · {m.up} · {m.curso}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
