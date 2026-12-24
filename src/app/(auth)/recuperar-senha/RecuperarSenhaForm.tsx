"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, MailCheck } from "lucide-react";
import { motion } from "framer-motion";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { AuthInput } from "@/components/auth/AuthInput";
import { AuthShell } from "@/components/auth/AuthShell";
import { useAuthTheme } from "@/components/auth/useAuthTheme";
import { useCaptcha } from "@/components/auth/Captcha";
import { solicitarRecuperacaoAction } from "./actions";

export function RecuperarSenhaForm({ linkVencido }: { linkVencido: boolean }) {
  const { textMain, textSub, dividerColor } = useAuthTheme();
  const captcha = useCaptcha();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState(linkVencido ? "El enlace expiró o ya fue usado. Pide uno nuevo con tu correo." : "");
  const [enviadoPara, setEnviadoPara] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setErro("");
    setLoading(true);
    const r = await solicitarRecuperacaoAction(email, captcha.token);
    setLoading(false);
    captcha.renovar();
    if (r.error) { setErro(r.error); return; }
    setEnviadoPara(email.trim());
  }

  return (
    <AuthShell logoId="recuperar">
      <div className="w-full max-w-[400px] flex flex-col gap-5 mx-auto">
        {enviadoPara ? (
          <div className="flex flex-col items-center gap-6 text-center">
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.1 }}
              className="flex items-center justify-center w-20 h-20 rounded-full"
              style={{ backgroundColor: "var(--auth-destaque-fundo)" }}
            >
              <MailCheck size={38} color="var(--accent)" strokeWidth={1.5} />
            </motion.div>
            <div className="flex flex-col gap-3">
              <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: textMain }}>
                ¡Revisa tu correo!
              </h1>
              <p className="text-sm leading-relaxed" style={{ color: textSub }}>
                Si existe una cuenta con <span className="font-semibold break-all" style={{ color: textMain }}>{enviadoPara}</span>,
                te enviamos un enlace para crear una nueva contraseña. El enlace vence en una hora.
              </p>
              <p className="text-sm leading-relaxed" style={{ color: textSub }}>
                Si no lo ves en unos minutos, revisa la carpeta de spam.
              </p>
            </div>
            <div className="h-px w-full" style={{ backgroundColor: dividerColor }} />
            <button
              type="button"
              onClick={() => setEnviadoPara(null)}
              className="text-sm font-semibold hover:opacity-75 transition-opacity"
              style={{ color: "var(--accent)" }}
            >
              Usar otro correo
            </button>
            <Link href="/login" className="text-sm font-semibold hover:opacity-75 transition-opacity" style={{ color: textSub }}>
              ← Volver al inicio de sesión
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-1.5">
              <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: textMain }}>
                ¿Olvidaste tu contraseña?
              </h1>
              <p className="text-sm leading-relaxed" style={{ color: textSub }}>
                Escribe el correo de tu cuenta y te enviaremos un enlace para crear una nueva.
              </p>
            </div>

            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <AuthInput
                id="email"
                label="Correo electrónico"
                type="email"
                placeholder="gavin@hooli.com"
                autoComplete="email"
                value={email}
                onChange={setEmail}
                icon={Mail}
              />

              {captcha.campo}

              {erro && (
                <p className="text-xs px-1 text-center" style={{ color: "var(--error)" }}>
                  {erro}
                </p>
              )}

              <LoadingButton type="submit" loading={loading} loadingText="Enviando…" disabled={!email.trim() || captcha.falta}>
                Enviar enlace <span className="btn-seta" aria-hidden="true">→</span>
              </LoadingButton>

              <p className="text-center text-sm" style={{ color: textSub }}>
                ¿La recordaste?{" "}
                <Link href="/login" className="font-semibold hover:opacity-75 transition-opacity" style={{ color: "var(--accent)" }}>
                  Inicia sesión
                </Link>
              </p>
            </form>
          </>
        )}
      </div>
    </AuthShell>
  );
}
