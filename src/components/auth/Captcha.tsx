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

// Widget do Cloudflare Turnstile. Só aparece quando precisa que a pessoa faça algo (ADR 0041).
function Widget({ onToken }: { onToken: (token: string) => void }) {
  const { isDark } = useAuthTheme();
  const alvo = useRef<HTMLDivElement>(null);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    if (!pronto || !alvo.current || !window.turnstile) return;
    const id = window.turnstile.render(alvo.current, {
      sitekey: CHAVE,
      theme: isDark ? "dark" : "light",
      size: "flexible",
      language: "es",
      appearance: "interaction-only",
      callback: onToken,
      "expired-callback": () => onToken(""),
      "error-callback": () => onToken(""),
    });
    return () => window.turnstile?.remove(id);
  }, [pronto, isDark, onToken]);

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={() => setPronto(true)} />
      <div ref={alvo} />
    </>
  );
}

// `campo` vai dentro do formulário e `token` para a server action. O token vale uma vez: chamar `renovar`
// depois de cada envio que mantém a pessoa na tela. Sem a chave do Turnstile, não mostra nada.
export function useCaptcha() {
  const [token, setToken] = useState("");
  const [rodada, setRodada] = useState(0);
  const renovar = useCallback(() => {
    setToken("");
    setRodada((r) => r + 1);
  }, []);
  return { token, renovar, campo: CHAVE ? <Widget key={rodada} onToken={setToken} /> : null };
}
