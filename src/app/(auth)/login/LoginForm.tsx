"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, ShieldAlert } from "lucide-react";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { loginAction } from "./actions";
import { AuthInput } from "@/components/auth/AuthInput";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthGoogleOption } from "@/components/auth/AuthGoogleOption";
import { useAuthTheme } from "@/components/auth/useAuthTheme";
import { useCaptcha } from "@/components/auth/Captcha";

// Os avisos vêm na URL (lidos no navegador, para a página continuar estática e rápida):
// `?motivo=sesion-cerrada` do proxy, quando outro login encerrou a sessão (ADR 0036), e
// `?error=auth_callback_failed` do /auth/callback, quando o link do e-mail não abriu a sessão
export function LoginForm() {
  const params = useSearchParams();
  const sesionCerrada = params.get("motivo") === "sesion-cerrada";
  const enlaceFallido = params.get("error") === "auth_callback_failed";
  const { textMain, textSub } = useAuthTheme();
  const router = useRouter();
  const captcha = useCaptcha();
  const [rememberMe, setRememberMe] = useState(false);
  const [email, setEmail]           = useState("");
  const [password, setPassword]     = useState("");
  const [loading, setLoading]       = useState(false);
  const [serverError, setServerError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setServerError("");
    setLoading(true);
    const result = await loginAction(email, password, captcha.token);
    setLoading(false);
    if (result.error) { setServerError(result.error); captcha.renovar(); return; }
    router.push("/dashboard");
  }

  return (
    <AuthShell logoId="login" animatedLogo>
      <div className="w-full max-w-[400px] flex flex-col gap-5 mx-auto">

        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: textMain }}>
            ¡Bienvenido!
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: textSub }}>
            Ingresa tus credenciales para continuar aprendiendo.
          </p>
        </div>

        {enlaceFallido && !sesionCerrada && (
          <p role="status" className="rounded-xl border px-4 py-3 text-sm leading-relaxed" style={{ borderColor: "var(--border)", color: textSub }}>
            No pudimos abrir tu sesión con ese enlace: puede haber vencido, ya haberse usado o abrirse en otro navegador. Si ya confirmaste tu correo, ingresa con tu contraseña.
          </p>
        )}

        {sesionCerrada && (
          <div
            role="alert"
            className="flex gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed"
            style={{ borderColor: "color-mix(in srgb, var(--warning) 45%, transparent)", background: "color-mix(in srgb, var(--warning) 10%, transparent)", color: textMain }}
          >
            <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" style={{ color: "var(--warning)" }} aria-hidden />
            <div className="flex flex-col gap-1">
              <strong className="font-semibold">Tu cuenta se abrió en otro dispositivo</strong>
              <span style={{ color: textSub }}>
                Por seguridad, tu cuenta solo puede usarse en un dispositivo a la vez, así que cerramos esta sesión. Si no fuiste tú, ingresa y cambia tu contraseña.
              </span>
            </div>
          </div>
        )}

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

          <AuthInput
            id="password"
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
            icon={Lock}
          />

          {/* Lembrar + esqueci — empilha em telas muito pequenas */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded accent-[var(--accent)] cursor-pointer"
              />
              <span className="text-sm" style={{ color: textSub }}>
                Mantenerme conectado
              </span>
            </label>
            <Link
              href="/recuperar-senha"
              className="text-sm font-medium transition-opacity hover:opacity-75"
              style={{ color: "var(--accent)" }}
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          {captcha.campo}

          {serverError && (
            <p className="text-xs px-1 text-center" style={{ color: "var(--error)" }}>
              {serverError}
            </p>
          )}

          <LoadingButton type="submit" loading={loading} loadingText="Entrando…" disabled={captcha.falta}>
            Entrar <span className="btn-seta" aria-hidden="true">→</span>
          </LoadingButton>

          <AuthGoogleOption label="Entrar con Google" />

          <p className="text-center text-sm" style={{ color: textSub }}>
            ¿No tienes cuenta?{" "}
            <Link
              href="/cadastro"
              className="font-semibold hover:opacity-75 transition-opacity"
              style={{ color: "var(--accent)" }}
            >
              Regístrate gratis
            </Link>
          </p>
        </form>
      </div>
    </AuthShell>
  );
}
