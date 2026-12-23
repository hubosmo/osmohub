"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { guardarPosicaoVideo, marcarVideoAssistido } from "@/lib/actions/progresso";
import { FRACAO_VIDEO_ASSISTIDO } from "@/lib/progresso";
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
export function VideoAssistidoTracker({ topicoId, provedor, jaAssistido, posicaoInicial = 0, guardarPosicao = false }: {
  topicoId: string; provedor: ProvedorVideo; jaAssistido: boolean; posicaoInicial?: number; guardarPosicao?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const router = useRouter();
  // O ponto de retomada vale só ao abrir a página: não muda quando o servidor recarrega os dados no meio do vídeo
  const retomarDe = useRef(posicaoInicial);
  const retomado = useRef(false);

  useEffect(() => {
    const iframe = ref.current?.parentElement?.querySelector("iframe");
    if (!iframe || (jaAssistido && !guardarPosicao)) return;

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
        void marcarVideoAssistido(topicoId).then((ok) => { if (ok) router.refresh(); });
      }
    }

    function enviar(msg: Mensagem) {
      iframe?.contentWindow?.postMessage(JSON.stringify(msg), origem);
    }

    // Leva o player ao ponto em que o aluno parou (uma vez só por abertura da página)
    function retomar() {
      if (retomado.current) return;
      retomado.current = true;
      if (!guardarPosicao || retomarDe.current < INICIO_MINIMO_S) return;
      if (provedor === "youtube") {
        enviar({ event: "command", func: "seekTo", args: [retomarDe.current, true] });
        enviar({ event: "command", func: "pauseVideo", args: [] });
      } else {
        enviar({ context: "player.js", version: "0.0.11", method: "setCurrentTime", value: retomarDe.current });
      }
    }

    // Vimeo e Bunny falam o protocolo player.js; o YouTube usa o da sua IFrame API
    function assinar() {
      if (provedor === "youtube") {
        enviar({ event: "listening", id: 1, channel: "widget" });
      } else {
        for (const evento of ["timeupdate", "ready", "pause", "ended"]) {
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
        if (!retomado.current && estado !== 1) { retomar(); return; }
        somar(tempo, num(info.duration), estado === null || estado === 1);
        if (estado === 2) gravarAgora();
        if (estado === 0) gravar(0);
        return;
      }

      if (msg.event === "ready") {
        assinar();
        retomar();
        return;
      }
      if (msg.event === "pause") {
        gravarAgora();
        return;
      }
      if (msg.event === "ended") {
        gravar(0);
        return;
      }
      if (msg.event === "timeupdate") {
        const v = msg.value as Mensagem | undefined;
        const tempo = num(v?.seconds);
        if (tempo === null) return;
        // Se o player nunca avisou "ready", a retomada acontece no primeiro sinal de reprodução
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

  return <span ref={ref} aria-hidden="true" hidden />;
}
