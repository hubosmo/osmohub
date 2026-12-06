"use client";

import { useTheme } from "@/components/providers/ThemeProvider";

// Paleta própria das telas de autenticação (fundo com imagem), diferente dos tokens do app.
// Os valores ficam em globals.css (--auth-*), por marca e tema.
export function useAuthTheme() {
  const isDark = useTheme().theme === "dark";
  return {
    isDark,
    dividerColor: "var(--auth-divisor)",
    textMain: "var(--auth-texto)",
    textSub: "var(--auth-texto-sub)",
    textFaded: "var(--auth-texto-apagado)",
  };
}
