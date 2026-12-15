// Chave em pílula com duas ou mais opções
export function ChaveDeOpcoes<T extends string>({ rotulo, valor, opcoes, onMudar }: { rotulo: string; valor: T; opcoes: { id: T; nome: string; selo?: string }[]; onMudar: (id: T) => void }) {
  return (
    <div className="flex gap-0.5 rounded-full border border-[var(--border)] p-0.5" style={{ backgroundColor: "var(--bg-surface)" }} role="group" aria-label={rotulo}>
      {opcoes.map(({ id, nome, selo }) => (
        <button key={id} type="button" onClick={() => onMudar(id)} aria-pressed={valor === id} className="flex min-h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 sm:flex-none whitespace-nowrap rounded-full px-2 text-[11px] font-bold sm:px-3 sm:text-xs transition-colors" style={valor === id ? { backgroundColor: "var(--accent)", color: "white" } : { color: "var(--text-secondary)" }}>
          {nome}
          {selo && <span className="rounded-full border border-current px-1 text-[10px] max-[359px]:hidden">{selo}</span>}
        </button>
      ))}
    </div>
  );
}
