"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { AuthShell } from "@/components/auth/AuthShell";
import { useAuthTheme } from "@/components/auth/useAuthTheme";
import { confirmarEnlaceAction } from "./actions";

interface Props {
  tokenHash: string;
  tipo: string;
  titulo: string;
  boton: string;
}

// O link do e-mail só é gasto quando a pessoa toca no botão: abrir a página (o app instalado e o navegador abrem os
// dois, antivírus de e-mail abre sozinho) não consome nada. ADR 0039.
export function ConfirmarEnlace({ tokenHash, tipo, titulo, boton }: Props) {
  const { textMain, textSub } = useAuthTheme();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  async function handleClick() {
    setErro("");
    setLoading(true);
    try {
      const resultado = await confirmarEnlaceAction(tokenHash, tipo);
      if ("error" in resultado) {
        setErro(resultado.error);
        setLoading(false);
        return;
      }
      router.replace(resultado.destino);
    } catch {
      setErro("No pudimos continuar. Revisa tu conexión e intenta nuevamente.");
      setLoading(false);
    }
  }

  return (
    <AuthShell logoId="confirm">
      <div className="w-full max-w-[400px] flex flex-col gap-5 mx-auto text-center">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: textMain }}>{titulo}</h1>
          <p className="text-sm leading-relaxed" style={{ color: textSub }}>Toca el botón para continuar.</p>
        </div>
        <LoadingButton loading={loading} loadingText="Un momento..." onClick={handleClick}>{boton}</LoadingButton>
        {erro && <p role="alert" className="text-sm" style={{ color: "var(--error)" }}>{erro}</p>}
      </div>
    </AuthShell>
  );
}
