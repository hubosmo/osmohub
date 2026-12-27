"use client";

import Link from "next/link";
import { HeartCrack } from "lucide-react";
import { motion } from "framer-motion";
import { AuthShell } from "@/components/auth/AuthShell";
import { useAuthTheme } from "@/components/auth/useAuthTheme";
import { MARCA } from "@/lib/brand";

// Depois de eliminar a conta (ADR 0046): a confirmação de que deu certo, em vez de cair calado na página inicial
export default function CuentaEliminadaPage() {
  const { dividerColor, textMain, textSub } = useAuthTheme();

  return (
    <AuthShell logoId="cuenta-eliminada">
      <div className="mx-auto flex w-full max-w-[400px] flex-col items-center gap-7 text-center">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.1 }}
          className="flex h-20 w-20 items-center justify-center rounded-full lg:h-24 lg:w-24"
          style={{ backgroundColor: "var(--auth-destaque-fundo)" }}
        >
          <HeartCrack size={40} color="var(--accent)" strokeWidth={1.5} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut", delay: 0.28 }}
          className="flex flex-col gap-3"
        >
          <h1 className="text-2xl font-bold lg:text-3xl" style={{ color: textMain }}>Tu cuenta fue eliminada</h1>
          <p className="text-sm leading-relaxed" style={{ color: textSub }}>
            Borramos tu perfil, tu progreso y tus datos de estudio. Si tenías un débito automático, también lo cancelamos.
          </p>
          <p className="text-sm leading-relaxed" style={{ color: textSub }}>
            Te vamos a extrañar. Cuando quieras volver, {MARCA.nome} te espera.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut", delay: 0.48 }}
          className="flex w-full flex-col gap-3"
        >
          <Link href="/" data-som="clique" className="btn-capa rounded-lg py-3 text-center text-sm font-semibold text-white" style={{ backgroundColor: "var(--accent)" }}>
            Volver al inicio
          </Link>
          <div className="h-px w-full" style={{ backgroundColor: dividerColor }} />
          <p className="text-sm" style={{ color: textSub }}>
            ¿Fue un error?{" "}
            <Link href="/cadastro" className="font-semibold hover:opacity-75" style={{ color: "var(--accent)" }}>Crea una cuenta nueva</Link>
          </p>
        </motion.div>
      </div>
    </AuthShell>
  );
}
