"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { AuthInput } from "@/components/auth/AuthInput";
import { AuthShell } from "@/components/auth/AuthShell";
import { useAuthTheme } from "@/components/auth/useAuthTheme";
import { redefinirSenhaAction } from "./actions";

// Chega aqui pelo link do e-mail (via /auth/callback, que já abriu a sessão). Grava a senha nova e entra.
export default function RedefinirSenhaPage() {
  const { textMain, textSub } = useAuthTheme();
  const router = useRouter();
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  const naoConferem = confirmacao.length > 0 && senha !== confirmacao;
  const linkVencido = erro.startsWith("El enlace expiró");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading || naoConferem) return;
    setErro("");
    setLoading(true);
    const r = await redefinirSenhaAction(senha);
    setLoading(false);
    if (r.error) { setErro(r.error); return; }
    toast.success("¡Contraseña actualizada!");
    router.push("/dashboard");
  }

  return (
    <AuthShell logoId="redefinir">
      <div className="w-full max-w-[400px] flex flex-col gap-5 mx-auto">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: textMain }}>
            Crea una nueva contraseña
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: textSub }}>
            Elige una contraseña que no hayas usado antes en esta cuenta.
          </p>
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <AuthInput
            id="nueva-contrasena"
            label="Nueva contraseña"
            type="password"
            placeholder="Mín. 6 caracteres"
            autoComplete="new-password"
            value={senha}
            onChange={setSenha}
            icon={Lock}
          />
          <AuthInput
            id="confirmar-contrasena"
            label="Confirmar contraseña"
            type="password"
            placeholder="Repite tu contraseña"
            autoComplete="new-password"
            value={confirmacao}
            onChange={setConfirmacao}
            icon={Lock}
          />

          {naoConferem && (
            <p className="text-xs px-1" style={{ color: "var(--error)" }}>Las contraseñas no coinciden.</p>
          )}
          {erro && (
            <p className="text-xs px-1 text-center" style={{ color: "var(--error)" }}>
              {erro}{" "}
              {linkVencido && (
                <Link href="/recuperar-senha" className="font-semibold underline" style={{ color: "var(--accent)" }}>
                  Pedir otro enlace
                </Link>
              )}
            </p>
          )}

          <LoadingButton type="submit" loading={loading} loadingText="Guardando…" disabled={!senha || naoConferem}>
            Guardar contraseña <span className="btn-seta" aria-hidden="true">→</span>
          </LoadingButton>
        </form>
      </div>
    </AuthShell>
  );
}
