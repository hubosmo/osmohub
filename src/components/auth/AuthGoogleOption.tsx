"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GoogleIcon } from "@/components/brand/GoogleIcon";
import { useAuthTheme } from "./useAuthTheme";

// O botão só aparece com o provedor Google ligado no Supabase daquele deploy (ADR 0042)
const LIGADO = process.env.NEXT_PUBLIC_LOGIN_GOOGLE === "1";

const ERRO = "No pudimos abrir Google. Intenta nuevamente.";

// Leva ao Google; devolve false se não deu para abrir. `destino`: para onde ir depois de entrar
async function abrirGoogle(destino?: string): Promise<boolean> {
  try {
    // Carregado só no toque, para não pesar na tela de login
    const { createClient } = await import("@/lib/supabase/client");
    const volta = `${window.location.origin}/auth/callback?origen=google${destino ? `&next=${encodeURIComponent(destino)}` : ""}`;
    const { error } = await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: volta } });
    return !error;
  } catch {
    return false;
  }
}

// Divisor "o" + botão do Google, igual no login e no cadastro. No primeiro acesso o Supabase cria a conta,
// então o mesmo botão serve para entrar e para se cadastrar.
// `destino`: para onde ir depois de entrar (já conferido por quem chama; o /auth/callback confere de novo)
export function AuthGoogleOption({ label, destino }: { label: string; destino?: string }) {
  const { isDark, dividerColor, textMain, textSub } = useAuthTheme();
  const [abrindo, setAbrindo] = useState(false);
  const [erro, setErro] = useState("");

  async function entrar() {
    setErro("");
    setAbrindo(true);
    if (await abrirGoogle(destino)) return; // o navegador já está indo para o Google
    setErro(ERRO);
    setAbrindo(false);
  }

  // Voltar do Google pelo botão do navegador restaura a página como estava: liberar o botão de novo
  useEffect(() => {
    const liberar = () => setAbrindo(false);
    window.addEventListener("pageshow", liberar);
    return () => window.removeEventListener("pageshow", liberar);
  }, []);

  // O botão «Entrar con Google» dos e-mails de convite chega em /login?con=google: abre o Google direto.
  // O parâmetro sai do endereço antes, para o «voltar» não abrir de novo
  useEffect(() => {
    if (!LIGADO || new URLSearchParams(window.location.search).get("con") !== "google") return;
    const relogio = setTimeout(() => {
      window.history.replaceState(null, "", window.location.pathname);
      setAbrindo(true);
      void abrirGoogle().then((indo) => {
        if (indo) return;
        setErro(ERRO);
        setAbrindo(false);
      });
    }, 0);
    return () => clearTimeout(relogio);
  }, []);

  if (!LIGADO) return null;

  return (
    <>
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px" style={{ backgroundColor: dividerColor }} />
        <span className="text-xs" style={{ color: isDark ? "#475569" : "#94A3B8" }}>o</span>
        <div className="flex-1 h-px" style={{ backgroundColor: dividerColor }} />
      </div>

      <button
        type="button"
        onClick={entrar}
        disabled={abrindo}
        className="btn-capa w-full flex items-center justify-center gap-3 rounded-lg py-3 text-sm font-semibold border transition-all hover:brightness-95 active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
        style={{
          backgroundColor: "transparent",
          borderColor: dividerColor,
          color: textMain,
        }}
      >
        <GoogleIcon />
        {abrindo ? "Abriendo Google…" : label}
      </button>

      {erro && <p role="alert" className="text-xs text-center" style={{ color: "var(--error)" }}>{erro}</p>}

      <p className="text-xs text-center leading-relaxed" style={{ color: textSub }}>
        Al continuar con Google aceptas los{" "}
        <Link href="/terminos" target="_blank" className="font-semibold hover:opacity-75" style={{ color: "var(--accent)" }}>términos y condiciones</Link>{" "}
        y la{" "}
        <Link href="/privacidad" target="_blank" className="font-semibold hover:opacity-75" style={{ color: "var(--accent)" }}>política de privacidad</Link>.
      </p>
    </>
  );
}
