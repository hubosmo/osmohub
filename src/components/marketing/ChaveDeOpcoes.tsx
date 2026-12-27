// Chave em pílula com duas ou mais opções, todas da mesma largura. `selo` (texto) ou `bandeira` (imagem) saltam numa
// bolha no canto da opção e, ao escolhê-la, chamam atenção (a chave da bolha muda e refaz a animação)
export function ChaveDeOpcoes<T extends string>({ rotulo, valor, opcoes, onMudar }: { rotulo: string; valor: T; opcoes: { id: T; nome: string; selo?: string; bandeira?: string }[]; onMudar: (id: T) => void }) {
  return (
    <div className="grid gap-0.5 rounded-full border border-[var(--border)] p-0.5" style={{ backgroundColor: "var(--bg-surface)", gridTemplateColumns: `repeat(${opcoes.length}, 1fr)` }} role="group" aria-label={rotulo}>
      {opcoes.map(({ id, nome, selo, bandeira }) => {
        const animacao = valor === id ? "desconto-ativo" : "bolha-estoura";
        return (
          <button key={id} type="button" onClick={() => onMudar(id)} aria-pressed={valor === id} className="relative flex min-h-8 cursor-pointer items-center justify-center whitespace-nowrap rounded-full px-3 text-[11px] font-bold transition-colors sm:px-4 sm:text-xs" style={valor === id ? { backgroundColor: "var(--accent)", color: "white" } : { color: "var(--text-secondary)" }}>
            {nome}
            {selo && (
              <span key={animacao} className={`${animacao} absolute -right-1 -top-3 rounded-full border-2 border-[var(--accent)] bg-white px-1.5 text-[10px] font-extrabold leading-4 text-[var(--accent)] shadow-md`}>
                {selo}
              </span>
            )}
            {bandeira && (
              // eslint-disable-next-line @next/next/no-img-element -- SVG pequeno de public/, não passa pelo otimizador
              <img key={animacao} src={bandeira} alt="" width={22} height={22} className={`${animacao} absolute -right-1 -top-3 h-[22px] w-[22px] rounded-full border-2 border-white shadow-md`} />
            )}
          </button>
        );
      })}
    </div>
  );
}
