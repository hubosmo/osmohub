// Reflexo de luz que atravessa a capa de um card. No computador passa no hover (o card pai precisa ter a classe
// `group`); em tela de toque, onde não existe hover, passa sozinho uma vez quando a página carrega, um card depois
// do outro (`ordem` = posição do card na lista). Com "reduzir movimento" ligado, não anima no toque.
// A animação automática fica em globals.css (.capa-reflexo).
const ATRASO_INICIAL_MS = 450; // espera a capa aparecer
const ATRASO_ENTRE_CARDS_MS = 180;
const MAX_CARDS_EM_SEQUENCIA = 8; // depois disso os cards já estão fora da tela; não vale esperar mais

export function CapaReflexo({ ordem = 0 }: { ordem?: number }) {
  const atraso = ATRASO_INICIAL_MS + Math.min(ordem, MAX_CARDS_EM_SEQUENCIA) * ATRASO_ENTRE_CARDS_MS;
  return (
    <div
      aria-hidden
      className="capa-reflexo pointer-events-none absolute inset-y-0 left-0 -translate-x-full skew-x-[-20deg] transition-transform duration-1000 ease-in-out group-hover:translate-x-[200%]"
      style={{
        background: "linear-gradient(to right, transparent 0%, rgba(255,255,255,0.07) 50%, transparent 100%)",
        width: "60%",
        animationDelay: `${atraso}ms`,
      }}
    />
  );
}
