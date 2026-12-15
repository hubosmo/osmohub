"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import type { Icon } from "@phosphor-icons/react";
import { BookOpenTextIcon, DeviceMobileIcon, ExamIcon, FolderStarIcon, ImagesIcon, MonitorPlayIcon, NotebookIcon, TargetIcon } from "@phosphor-icons/react/dist/ssr";
import { MARCA, type RecursoDoAtomo } from "@/lib/brand";
import { emModoLeve } from "@/lib/modo-leve";
import { NIVEIS, TEMPO_INICIAL, anelDoNivel, caminhoDoAnel, estiloDaBolha, opacidadeDoNome } from "./atomo-geometria";
import { NucleoDoAtomo } from "./NucleoDoAtomo";
import { SegredoDoNucleo } from "./SegredoDoNucleo";
import { OrbitasDoAtomo } from "./OrbitasDoAtomo";
import { LegendaDoRecurso } from "./LegendaDoRecurso";
import { EsferaDoRecurso } from "./EsferaDoRecurso";

// Átomo em que cada elétron é um recurso da plataforma: bolhas que percorrem três órbitas inclinadas, passando pela
// frente e por trás do núcleo. O giro não para; a apresentação avança sozinha e tocar numa bolha mostra a dela.

const ICONES: Record<RecursoDoAtomo["id"], Icon> = {
  video: MonitorPlayIcon, articulo: BookOpenTextIcon, atlas: ImagesIcon, cuestionario: ExamIcon, practica: TargetIcon, plan: FolderStarIcon,
  cuaderno: NotebookIcon, celular: DeviceMobileIcon,
};

// Poeira em volta, em posições e tamanhos diferentes (% do quadro, px, desfoque): ajuda a dar profundidade
const POEIRA = [[12, 18, 10, 2], [86, 12, 6, 1], [92, 66, 12, 3], [8, 74, 7, 1], [68, 94, 8, 2], [32, 6, 5, 0]];

const VOLTA_MS = 36000;
// No modo leve o átomo se redesenha no máximo a cada 30 ms enquanto gira, e a inércia da rolagem leva uns 0,4 s para acabar
const INTERVALO_LEVE_MS = 30;
const INERCIA_MS = 140;
const PASSO_MS = 3800;
const PAUSA_APOS_TOQUE_MS = 9000;

// Escreve no estilo só quando o valor mudou em relação ao último escrito
function escrever(el: HTMLElement, escrito: Record<string, string>, propriedade: "transform" | "opacity" | "filter" | "zIndex", valor: string) {
  if (escrito[propriedade] === valor) return;
  escrito[propriedade] = valor;
  el.style[propriedade] = valor;
}

export function AtomoDeRecursos({ recursos }: { recursos: RecursoDoAtomo[] }) {
  const [ativo, setAtivo] = useState(0);
  const [tocado, setTocado] = useState(false);
  // Elétron sob o mouse: o átomo para, para ele ser fácil de clicar
  const [sobre, setSobre] = useState<number | null>(null);
  // Depois do primeiro clique o convite da legenda some
  const [descobriu, setDescobriu] = useState(false);
  // Easter egg do núcleo: de onde o popup sai, e se está aberto
  const [origem, setOrigem] = useState<{ x: number; y: number } | null>(null);
  const [segredoAberto, setSegredoAberto] = useState(false);
  const reduzir = useReducedMotion();
  // Onde cada recurso fica: o nível (vem da marca) e a vez dele entre os do mesmo nível
  const lugares = useMemo(
    () => recursos.map((recurso, i) => ({
      nivel: recurso.nivel - 1,
      posicao: recursos.slice(0, i).filter((r) => r.nivel === recurso.nivel).length,
      total: recursos.filter((r) => r.nivel === recurso.nivel).length,
    })),
    [recursos],
  );
  const bolhas = useRef<(HTMLSpanElement | null)[]>([]);
  const orbitas = useRef<(SVGGElement | null)[]>([]);
  const tempo = useRef(TEMPO_INICIAL);
  // Modo leve: ângulo que a rolagem ainda vai somar ao giro (guardado fora do efeito, que se refaz a cada elétron ativo)
  const impulso = useRef(0);
  // Fora da tela o átomo para de girar e de avançar, para não gastar bateria
  const quadroDoAtomo = useRef<HTMLDivElement>(null);
  const naTela = useInView(quadroDoAtomo);
  // Com o popup do núcleo aberto o átomo também para: o navegador fica livre para animar a abertura do popup
  const rodando = naTela && !segredoAberto;

  useEffect(() => {
    if (reduzir || sobre !== null || !rodando) return;
    const espera = setTimeout(() => {
      setAtivo((i) => (i + 1) % recursos.length);
      setTocado(false);
    }, tocado ? PAUSA_APOS_TOQUE_MS : PASSO_MS);
    return () => clearTimeout(espera);
  }, [ativo, tocado, sobre, reduzir, rodando, recursos.length]);

  // O giro escreve direto nos elementos, sem redesenhar o React a cada quadro. No computador ele é contínuo; no celular e
  // no tablet (modo leve) o átomo só gira enquanto a página rola, e a luz das órbitas corre junto: parado, quase não gasta
  useEffect(() => {
    if (reduzir || !rodando) return;
    const leve = emModoLeve();
    const quadroEl = quadroDoAtomo.current;
    // Elementos e últimos valores escritos guardados uma vez: nada de consultar o DOM nem reescrever valor igual a cada quadro
    const nomes = bolhas.current.map((bolha) => bolha?.querySelector<HTMLElement>("[data-nome]") ?? null);
    const tracos = orbitas.current.map((grupo) => (grupo ? Array.from(grupo.querySelectorAll("path")) : []));
    const escritoBolha = bolhas.current.map((): Record<string, string> => ({}));
    const escritoNome = bolhas.current.map(() => "");
    const escritoAnel = orbitas.current.map(() => ({ giro: "", caminho: "" }));

    const desenhar = () => {
      bolhas.current.forEach((bolha, i) => {
        if (!bolha) return;
        const estilo = estiloDaBolha(lugares[i], tempo.current, i === ativo);
        const sobreEste = i === sobre;
        escrever(bolha, escritoBolha[i], "transform", estilo.transform);
        escrever(bolha, escritoBolha[i], "opacity", sobreEste ? "1" : estilo.opacity);
        escrever(bolha, escritoBolha[i], "filter", sobreEste || leve ? "none" : estilo.filter);
        escrever(bolha, escritoBolha[i], "zIndex", sobreEste ? "40" : estilo.zIndex);
        const nome = nomes[i];
        if (nome) {
          const opacidade = sobreEste ? "1" : opacidadeDoNome(lugares[i], tempo.current, i === ativo, recursos[i].rotulo.length);
          if (opacidade !== escritoNome[i]) { escritoNome[i] = opacidade; nome.style.opacity = opacidade; }
        }
      });
      orbitas.current.forEach((grupo, i) => {
        const nivel = i % NIVEIS.length;
        const { inclinacao, b } = anelDoNivel(nivel, tempo.current);
        const caminho = caminhoDoAnel(NIVEIS[nivel].a, b);
        const giro = `rotate(${inclinacao.toFixed(2)})`;
        if (giro !== escritoAnel[i].giro) { escritoAnel[i].giro = giro; grupo?.setAttribute("transform", giro); }
        if (caminho !== escritoAnel[i].caminho) { escritoAnel[i].caminho = caminho; tracos[i].forEach((traco) => traco.setAttribute("d", caminho)); }
      });
    };

    let quadro = 0;
    if (leve) {
      // O giro vem da rolagem: cada px rolado vira um pouco de ângulo, que o átomo vai consumindo com inércia e então para
      const radPorPx = (Math.PI / 2) / Math.max(600, window.innerHeight); // um quarto de volta por tela rolada
      let ultimoY = window.scrollY;
      let antes: number | null = null;
      let acumulado = 0;
      const marcar = (movendo: boolean) => quadroEl?.setAttribute("data-atomo-movendo", String(movendo));
      const passo = (agora: number) => {
        quadro = 0;
        acumulado += antes === null ? 0 : Math.min(agora - antes, 100);
        antes = agora;
        if (acumulado >= INTERVALO_LEVE_MS) {
          const dado = impulso.current * (1 - Math.exp(-acumulado / INERCIA_MS));
          impulso.current -= dado;
          tempo.current += dado;
          acumulado = 0;
          desenhar();
        }
        if (Math.abs(impulso.current) > 0.002) quadro = requestAnimationFrame(passo);
        else { antes = null; marcar(false); }
      };
      const aoRolar = () => {
        const y = window.scrollY;
        impulso.current = Math.max(-Math.PI, Math.min(Math.PI, impulso.current + (y - ultimoY) * radPorPx));
        ultimoY = y;
        marcar(true);
        if (!quadro) quadro = requestAnimationFrame(passo);
      };
      desenhar();
      marcar(Math.abs(impulso.current) > 0.002);
      if (Math.abs(impulso.current) > 0.002) quadro = requestAnimationFrame(passo);
      window.addEventListener("scroll", aoRolar, { passive: true });
      return () => {
        window.removeEventListener("scroll", aoRolar);
        cancelAnimationFrame(quadro);
        quadroEl?.removeAttribute("data-atomo-movendo");
      };
    }

    let antes: number | null = null;
    const girar = (agora: number) => {
      quadro = requestAnimationFrame(girar);
      if (antes !== null && sobre === null) tempo.current += ((agora - antes) / VOLTA_MS) * 2 * Math.PI;
      antes = agora;
      desenhar();
    };
    quadro = requestAnimationFrame(girar);
    return () => cancelAnimationFrame(quadro);
  }, [ativo, sobre, reduzir, rodando, lugares, recursos]);


  function escolher(i: number) {
    setAtivo(i);
    setTocado(true);
    setDescobriu(true);
  }

  // Um pouco acima do centro e com a legenda encostada no quadro: os elétrons já deixam folga embaixo
  return (
    // O popup fica fora da coluna: ela está deslocada (translate), e um elemento fixed ficaria preso dentro dela
    <>
      <div className="mx-auto flex w-full max-w-[36rem] flex-col items-center md:-translate-y-12 2xl:max-w-[42rem]">
        <div ref={quadroDoAtomo} data-atomo-pausado={!rodando} className="relative isolate aspect-square w-full [container-type:inline-size] md:max-w-[max(24rem,calc(100dvh-22rem))]" role="group" aria-label="Qué incluye la plataforma">
          {/* Clarão atrás do átomo e poeira */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 26%, transparent) 0%, color-mix(in srgb, var(--accent) 8%, transparent) 38%, transparent 66%)" }} />
          {POEIRA.map(([x, y, lado, desfoque]) => (
            <span key={`${x}-${y}`} aria-hidden="true" className="pointer-events-none absolute rounded-full" style={{ left: `${x}%`, top: `${y}%`, width: lado, height: lado, filter: `blur(${desfoque}px)`, backgroundColor: "color-mix(in srgb, var(--accent) 65%, transparent)", boxShadow: "0 0 10px var(--accent)" }} />
          ))}

          <OrbitasDoAtomo metade="atras" grupos={orbitas} />

          <NucleoDoAtomo
            rotulo={MARCA.portada.segredo?.titulo}
            onAbrir={MARCA.portada.segredo ? (centro) => { setOrigem(centro); setSegredoAberto(true); } : undefined}
          />
          <OrbitasDoAtomo metade="frente" grupos={orbitas} />

          {/* Bolhas no mesmo desenho das bolhas de matéria (BolhasDeMateria) */}
          {recursos.map((recurso, i) => {
            const escolhido = i === ativo;
            return (
              <span key={recurso.id} ref={(el) => { bolhas.current[i] = el; }} className="absolute left-1/2 top-1/2 h-[max(12cqw,2.75rem)] w-[max(12cqw,2.75rem)]" style={estiloDaBolha(lugares[i], TEMPO_INICIAL, false)}>
                <button
                  type="button"
                  onClick={() => escolher(i)}
                  onPointerEnter={(e) => { if (e.pointerType === "mouse") setSobre(i); }}
                  onPointerLeave={() => setSobre(null)}
                  aria-pressed={escolhido}
                  aria-label={recurso.nome}
                  className="group/bolha block h-full w-full cursor-pointer rounded-full"
                >
                  {/* key: ao ser escolhida, a bolha estoura de novo */}
                  {/* No hover ela cresce e ganha o anel branco, um anúncio da aparência de escolhida */}
                  <span className="block h-full w-full rounded-full transition-[scale,box-shadow] duration-200 group-hover/bolha:scale-[1.18] group-hover/bolha:[box-shadow:0_0_0_3px_white,0_0_26px_white]">
                    <span key={String(escolhido)} className="bolha-estoura block h-full w-full rounded-full group-hover/bolha:brightness-110">
                      <EsferaDoRecurso icone={ICONES[recurso.id]} destacada={escolhido} className="h-full w-full" />
                    </span>
                  </span>
                  <span data-nome className="absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap transition-[scale] duration-200 group-hover/bolha:scale-125 text-[max(2.3cqw,0.625rem)] font-bold" style={{ color: "var(--text-primary)", textShadow: "0 0 6px var(--bg-base), 0 0 3px var(--bg-base)", opacity: opacidadeDoNome(lugares[i], TEMPO_INICIAL, escolhido, recurso.rotulo.length) }} aria-hidden="true">
                    {recurso.rotulo}
                  </span>
                </button>
              </span>
            );
          })}
        </div>

        <LegendaDoRecurso recursos={recursos} ativo={ativo} duracaoMs={tocado ? PAUSA_APOS_TOQUE_MS : PASSO_MS} tocado={tocado} pausado={sobre !== null} convidar={!descobriu} onEscolher={escolher} />
      </div>
      <SegredoDoNucleo aberto={segredoAberto} origem={origem} onFechar={() => setSegredoAberto(false)} />
    </>
  );
}
