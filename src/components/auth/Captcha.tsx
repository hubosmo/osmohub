"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { useAuthTheme } from "@/components/auth/useAuthTheme";

interface Turnstile {
  render: (alvo: HTMLElement, opcoes: Record<string, unknown>) => string;
  remove: (id: string) => void;
}

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const CHAVE = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

// Widget do Cloudflare Turnstile, sempre visível: a pessoa vê a verificação desde o começo e sabe o que esperar
// (no celular ele pode demorar alguns segundos e pedir um toque). ADR 0041.
function Widget({ onToken }: { onToken: (token: string) => void }) {
  const { isDark, textSub } = useAuthTheme();
  const alvo = useRef<HTMLDivElement>(null);
  const [pronto, setPronto] = useState(false);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    if (!pronto || !alvo.current || !window.turnstile) return;
    const id = window.turnstile.render(alvo.current, {
      sitekey: CHAVE,
      theme: isDark ? "dark" : "light",
      size: "flexible",
      language: "es",
      callback: onToken,
      "expired-callback": () => onToken(""),
      "error-callback": () => onToken(""),
    });
    return () => window.turnstile?.remove(id);
  }, [pronto, isDark, onToken]);

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setPronto(true)}
        onError={() => setFalhou(true)}
      />
      {/* Altura reservada: sem isto o botão pula quando o widget entra */}
      <div className="relative min-h-[65px]">
        {!pronto && (
          <p role="status" className="absolute inset-0 flex items-center justify-center text-center text-xs" style={{ color: textSub }}>
            {falhou ? "No se pudo cargar la verificación de seguridad. Recarga la página." : "Cargando la verificación de seguridad…"}
          </p>
        )}
        <div ref={alvo} />
      </div>
    </>
  );
}

// `campo` vai dentro do formulário, `token` para a server action e `falta` desativa o botão até a verificação passar. O token vale uma vez: chamar `renovar`
// depois de cada envio que mantém a pessoa na tela. Sem a chave do Turnstile, não mostra nada.
export function useCaptcha() {
  const [token, setToken] = useState("");
  const [rodada, setRodada] = useState(0);
  const renovar = useCallback(() => {
    setToken("");
    setRodada((r) => r + 1);
  }, []);
  return { token, renovar, falta: Boolean(CHAVE) && !token, campo: CHAVE ? <Widget key={rodada} onToken={setToken} /> : null };
}
