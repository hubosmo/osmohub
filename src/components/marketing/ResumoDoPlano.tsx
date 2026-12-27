import { useState, type ReactNode } from "react";
import Link from "next/link";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import type { PrecosDaPortada } from "@/lib/brand";
import { cascata } from "@/lib/motion";
import { MESES } from "@/lib/planes";
import { ValorAnimado } from "./ValorAnimado";
import { useFusao } from "./useFusao";
import { MoleculaDoPlano } from "./MoleculaDoPlano";
import { LoadingButton } from "@/components/ui/LoadingButton";
import type { Compra, Moeda, Periodo } from "./MontePlano";

const numero = new Intl.NumberFormat("es-AR");
const FORMATOS: Record<Moeda, (n: number) => string> = { pesos: (n) => `$${numero.format(n)}`, reales: (n) => `R$ ${numero.format(n)}` };

const COMO_PAGA: Record<Moeda, Record<Periodo, string>> = {
  pesos: { mensual: "Débito automático mensual", semestral: "Un solo pago, 6 meses de acceso", anual: "Un solo pago, 12 meses de acceso" },
  reales: { mensual: "Un Pix por mes", semestral: "Un solo Pix, 6 meses de acceso", anual: "Un solo Pix, 12 meses de acceso" },
};

const POR: Record<Periodo, string> = { mensual: " /mes", semestral: " /semestre", anual: " /año" };

const BOTAO = "block w-full rounded-xl px-6 py-2 text-center text-sm font-bold uppercase tracking-wide text-white";

interface Props {
  precos: PrecosDaPortada;
  escolhidas: string[];
  periodo: Periodo;
  moeda: Moeda;
  cotacao: number | null;
  mao: ReactNode;
  compra?: Compra;
}

// O carrinho: a molécula, a mão de cartas, o preço e o botão. Sem ação de compra, «Comprar» leva ao cadastro
export function ResumoDoPlano({ precos, escolhidas, periodo, moeda, cotacao, mao, compra }: Props) {
  const [pagando, setPagando] = useState(false);
  const [erro, setErro] = useState("");
  const quantas = escolhidas.length;
  const formatar = FORMATOS[moeda];
  const caixa = useFusao(quantas);
  // Em reais: pela cotação do dia, arredondando para o real inteiro acima (ADR 0029)
  const converter = (pesos: number) => (moeda === "reales" && cotacao ? Math.ceil(pesos / cotacao) : pesos);
  const plano = quantas < 2 ? precos.una : quantas === 2 ? precos.dos : (precos.todas ?? precos.dos);
  const valor = converter(plano[periodo]);

  // Quanto se deixa de gastar: no semestral e no anual, contra as mensalidades do mesmo tempo; no mensal, o combo contra as matérias separadas
  const poupa = periodo !== "mensual" ? converter(plano.mensual) * MESES[periodo] - valor : converter(precos.una.mensual) * quantas - valor;
  // No combo o selo é curto: o período já está no preço, logo acima
  const nota = poupa > 0 ? `Ahorrás ${formatar(poupa)}${quantas > 1 ? "" : " frente al mensual"}`
    : quantas === 1 ? `Sumá otra por +${formatar(converter(precos.dos.mensual) - converter(precos.una.mensual))} por mes` : "";

  const acao = quantas > 0 && compra ? compra({ materias: escolhidas, periodo, moeda, valor: formatar(valor) }) : null;

  async function pagar(iniciar: () => Promise<{ url?: string; erro?: string }>) {
    setErro("");
    setPagando(true);
    const r: { url?: string; erro?: string } = await iniciar().catch(() => ({ erro: "No pudimos iniciar el pago. Intenta nuevamente." }));
    if (r.url) return window.location.assign(r.url);
    // Sem endereço e sem erro: quem chamou seguiu por outro caminho (a janela do débito automático)
    if (r.erro) setErro(r.erro);
    setPagando(false);
  }

  // No celular: título e molécula na primeira linha, cartas ao lado do preço, para o carrinho ficar baixo.
  // No computador: molécula e cartas lado a lado e o resto empilhado, na altura das capas
  return (
    <div ref={caixa} className="entra relative mx-auto grid w-full grid-cols-[5.5rem_1fr] items-center gap-x-2 gap-y-1.5 rounded-3xl border border-[var(--border)] px-3 py-2.5 text-center md:h-[16rem] md:grid-cols-2 md:content-between md:gap-y-0 md:px-4 md:py-2" style={{ ...VIDRO_FOSCO, ...cascata(3) }}>
      <p className="col-span-2 flex min-h-8 items-center gap-2 justify-self-start text-xs font-semibold uppercase tracking-wider md:min-h-0 md:justify-self-center" style={{ color: "var(--text-secondary)" }}>
        Tu plan
        {/* key: cada vez que o combo se forma, o selo salta */}
        {quantas > 1 && <span key={quantas} className="surge-no-apice rounded-full px-2 py-0.5 text-[11px] font-bold normal-case text-white" style={{ backgroundColor: "var(--accent)" }}>O₂ combo</span>}
      </p>

      {/* No celular fica no canto, na linha do título, sem ocupar lugar na grade */}
      <div className="absolute right-3 top-2.5 md:static md:justify-self-end">
        <MoleculaDoPlano quantas={quantas} />
      </div>

      <div className="justify-self-center md:justify-self-start">{mao}</div>

      <div className="flex min-h-[3rem] flex-col items-center justify-center md:col-span-2" aria-live="polite">
        {quantas === 0 ? (
          <p className="text-xs md:text-sm" style={{ color: "var(--text-muted)" }}>Todavía no agregaste ninguna disciplina.</p>
        ) : (
          <>
            <p className="whitespace-nowrap" style={{ color: "var(--text-primary)" }}>
              <span className="sr-only">{formatar(valor)}</span>
              {/* key: trocar de moeda não «rola» de pesos para reais */}
              <span aria-hidden="true" className="text-2xl font-bold tabular-nums"><ValorAnimado key={moeda} valor={valor} quantas={quantas} formatar={formatar} /></span>
              <span className="text-sm font-semibold" style={{ color: "var(--text-secondary)" }}>{POR[periodo]}</span>
            </p>
            {/* No combo a economia é a recompensa: surge depois da fusão, num selo cheio */}
            {quantas > 1 ? (
              <p key={quantas} className="surge-no-apice rounded-xl px-2.5 py-0.5 text-[11px] font-bold leading-tight text-white md:text-xs" style={{ backgroundColor: "var(--accent)" }}>{nota}</p>
            ) : (
              <p className="text-xs font-semibold leading-tight" style={{ color: "var(--accent)" }}>{nota}</p>
            )}
          </>
        )}
      </div>

      <div className="col-span-2">
        {quantas === 0 ? (
          <button type="button" disabled className={`${BOTAO} opacity-40`} style={{ backgroundColor: "var(--accent)" }}>Comprar</button>
        ) : acao && "pagar" in acao ? (
          <LoadingButton loading={pagando} loadingText="Abriendo el pago…" onClick={() => void pagar(acao.pagar)} className={`${BOTAO} !rounded-xl !py-2`}>Pagar</LoadingButton>
        ) : acao && "ir" in acao ? (
          <Link href={acao.ir} data-som="clique" className={`btn-capa ${BOTAO}`} style={{ backgroundColor: "var(--accent)" }}>{acao.meio ? "Pagar" : "Comprar"}</Link>
        ) : acao ? (
          <a href={acao.href} target="_blank" rel="noopener noreferrer" data-som="clique" className={`btn-capa ${BOTAO} no-underline`} style={{ backgroundColor: "var(--accent)" }}>Comprar</a>
        ) : (
          <Link href="/cadastro" className={`btn-capa ${BOTAO}`} style={{ backgroundColor: "var(--accent)" }}>Comprar</Link>
        )}
      </div>
      <p className="col-span-2 text-[11px]" style={{ color: "var(--text-muted)" }}>{erro || (acao && "meio" in acao ? (acao.meio ? `${COMO_PAGA[moeda][periodo]} · ${acao.meio}` : COMO_PAGA[moeda][periodo]) : acao ? "Se abre WhatsApp con tu pedido" : COMO_PAGA[moeda][periodo])}</p>
    </div>
  );
}
