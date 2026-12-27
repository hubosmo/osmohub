"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { guardarPosicaoVideo, marcarVideoAssistido } from "@/lib/actions/progresso";
import { FRACAO_VIDEO_ASSISTIDO } from "@/lib/progresso";
import { avisarProgresso, marcarOcupado } from "@/lib/conquistas-cliente";
import type { ProvedorVideo } from "@/lib/video/provedor";

// Intervalo máximo entre duas leituras de tempo para contar como reprodução contínua; saltos maiores (o aluno
// adiantou o vídeo) e voltas atrás não somam. Assim, pular direto para o final não conta como assistido.
const SALTO_MAXIMO_S = 2.5;
// A posição é gravada a cada tanto enquanto o vídeo toca, e também ao pausar, terminar ou sair da página
const INTERVALO_GRAVAR_MS = 15_000;
// Antes disto não vale retomar; a menos de FIM_S do final o vídeo conta como terminado (o próximo acesso começa do início)
const INICIO_MINIMO_S = 5;
const FIM_S = 10;

type Mensagem = Record<string, unknown>;

function lerMensagem(data: unknown): Mensagem | null {
  if (typeof data === "string") {
    try {
      const parsed: unknown = JSON.parse(data);
      return parsed && typeof parsed === "object" ? (parsed as Mensagem) : null;
    } catch {
      return null;
    }
  }
  return data && typeof data === "object" ? (data as Mensagem) : null;
}

function num(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

// Posição a guardar: 0 (sem retomada) no começo ou perto do final do vídeo
function posicaoParaGuardar(tempo: number, duracao: number | null): number {
  if (tempo < INICIO_MINIMO_S) return 0;
  if (duracao && tempo >= duracao - FIM_S) return 0;
  return Math.floor(tempo);
}

// Vai dentro do contêiner do player. Soma o tempo realmente reproduzido (YouTube, Vimeo e Bunny avisam por
// postMessage) e, ao chegar a FRACAO_VIDEO_ASSISTIDO da duração, marca o vídeo como assistido.
// Com `guardarPosicao` (o vídeo principal do tema) também grava o ponto em que o aluno parou e, ao abrir, retoma de
// `posicaoInicial`.
export function VideoAssistidoTracker({ topicoId, provedor, jaAssistido, posicaoInicial = 0, guardarPosicao = false, duracaoSeg = null }: {
  topicoId: string; provedor: ProvedorVideo; jaAssistido: boolean; posicaoInicial?: number; guardarPosicao?: boolean; duracaoSeg?: number | null;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const router = useRouter();
  // O ponto de retomada vale só ao abrir a página: não muda quando o servidor recarrega os dados no meio do vídeo
  const retomarDe = useRef(posicaoInicial);
  const retomado = useRef(false);
  // Enquanto o aluno não dá play, a capa fica à mostra com a barra do ponto em que parou por cima
  const [iniciado, setIniciado] = useState(false);

  // Só ao sair da tela: o efeito abaixo reinicia com o vídeo ainda tocando (quando ele passa a «assistido»)
  useEffect(() => () => marcarOcupado("video", false), []);

  useEffect(() => {
    const iframe = ref.current?.parentElement?.querySelector("iframe");
    if (!iframe) return;

    let origem: string;
    try {
      origem = new URL(iframe.src).origin;
    } catch {
      return;
    }

    let assistido = 0;
    let ultimo: number | null = null;
    let duracaoConhecida: number | null = null;
    let concluido = jaAssistido;
    let ultimaGravada = retomarDe.current;
    let ultimoEnvio = Date.now();

    function gravar(posicao: number) {
      if (!guardarPosicao || posicao === ultimaGravada) return;
      ultimaGravada = posicao;
      ultimoEnvio = Date.now();
      void guardarPosicaoVideo(topicoId, posicao);
    }

    function gravarAgora() {
      if (ultimo !== null) gravar(posicaoParaGuardar(ultimo, duracaoConhecida));
    }

    function somar(tempo: number, duracao: number | null, tocando: boolean) {
      if (duracao) duracaoConhecida = duracao;
      if (!concluido && tocando && ultimo !== null) {
        const delta = tempo - ultimo;
        if (delta > 0 && delta <= SALTO_MAXIMO_S) assistido += delta;
      }
      ultimo = tempo;
      if (tocando && Date.now() - ultimoEnvio >= INTERVALO_GRAVAR_MS) gravarAgora();
      if (!concluido && duracao && duracao > 0 && assistido >= duracao * FRACAO_VIDEO_ASSISTIDO) {
        concluido = true;
        void marcarVideoAssistido(topicoId).then((ok) => { if (ok) { avisarProgresso(); router.refresh(); } });
      }
    }

    function enviar(msg: Mensagem) {
      iframe?.contentWindow?.postMessage(JSON.stringify(msg), origem);
    }

    // Leva o player ao ponto em que o aluno parou (uma vez só por abertura da página). Só acontece quando o aluno dá
    // play: assim a capa do vídeo continua aparecendo até lá, em vez de um quadro solto do meio do vídeo.
    function retomar() {
      if (retomado.current) return;
      retomado.current = true;
      setIniciado(true);
      if (!guardarPosicao || retomarDe.current < INICIO_MINIMO_S) return;
      if (provedor === "youtube") {
        enviar({ event: "command", func: "seekTo", args: [retomarDe.current, true] });
      } else {
        enviar({ context: "player.js", version: "0.0.11", method: "setCurrentTime", value: retomarDe.current });
      }
    }

    // Vimeo e Bunny falam o protocolo player.js; o YouTube usa o da sua IFrame API
    function assinar() {
      if (provedor === "youtube") {
        enviar({ event: "listening", id: 1, channel: "widget" });
      } else {
        for (const evento of ["timeupdate", "play", "pause", "ended"]) {
          enviar({ context: "player.js", version: "0.0.11", method: "addEventListener", value: evento, listener: evento });
        }
      }
    }

    function aoReceber(e: MessageEvent) {
      if (e.source !== iframe?.contentWindow) return;
      const msg = lerMensagem(e.data);
      if (!msg) return;

      if (provedor === "youtube") {
        const info = msg.info as Mensagem | undefined;
        if (msg.event !== "infoDelivery" || !info) return;
        const tempo = num(info.currentTime);
        if (tempo === null) return;
        // playerState 1 = reproduzindo, 2 = pausado, 0 = terminou
        const estado = num(info.playerState);
        if (estado === 1) retomar();
        // Sem comemoração por cima do vídeo: fica ocupado até pausar ou terminar
        if (estado !== null) marcarOcupado("video", estado === 1 || estado === 3);
        somar(tempo, num(info.duration), estado === null || estado === 1);
        if (estado === 2) gravarAgora();
        if (estado === 0) gravar(0);
        return;
      }

      if (msg.event === "play") {
        marcarOcupado("video", true);
        retomar();
        return;
      }
      if (msg.event === "pause") {
        marcarOcupado("video", false);
        gravarAgora();
        return;
      }
      if (msg.event === "ended") {
        marcarOcupado("video", false);
        gravar(0);
        return;
      }
      if (msg.event === "timeupdate") {
        const v = msg.value as Mensagem | undefined;
        const tempo = num(v?.seconds);
        if (tempo === null) return;
        // Garante a retomada mesmo se o aviso "play" não chegou
        retomar();
        somar(tempo, num(v?.duration), true);
      }
    }

    // Ao sair da página (aba em segundo plano, fechar, trocar de tela) grava onde estava
    function aoOcultar() {
      if (document.visibilityState === "hidden") gravarAgora();
    }

    window.addEventListener("message", aoReceber);
    document.addEventListener("visibilitychange", aoOcultar);
    window.addEventListener("pagehide", gravarAgora);
    iframe.addEventListener("load", assinar);
    assinar();
    // O YouTube só começa a enviar depois de "listening"; repete até o player responder
    const retry = setInterval(assinar, 2000);
    const parar = setTimeout(() => clearInterval(retry), 20000);

    return () => {
      gravarAgora();
      window.removeEventListener("message", aoReceber);
      document.removeEventListener("visibilitychange", aoOcultar);
      window.removeEventListener("pagehide", gravarAgora);
      iframe.removeEventListener("load", assinar);
      clearInterval(retry);
      clearTimeout(parar);
    };
  }, [topicoId, provedor, jaAssistido, guardarPosicao, router]);

  const mostrarAvance = guardarPosicao && !iniciado && !!duracaoSeg && posicaoInicial >= INICIO_MINIMO_S;
  return (
    <>
      <span ref={ref} aria-hidden="true" hidden />
      {mostrarAvance && duracaoSeg && (
        // Por cima da capa, sem bloquear os cliques no player: a barra mostra até onde o aluno já viu
        <span className="pointer-events-none absolute inset-0" aria-hidden="true">
          <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold tabular-nums text-white">
            Sigues en {Math.floor(posicaoInicial / 60)}:{String(posicaoInicial % 60).padStart(2, "0")}
          </span>
          <span className="absolute inset-x-0 bottom-0 h-1 bg-black/50">
            <span className="block h-full" style={{ width: `${Math.min(100, (posicaoInicial / duracaoSeg) * 100)}%`, backgroundColor: "var(--cor-player)" }} />
          </span>
        </span>
      )}
    </>
  );
}
