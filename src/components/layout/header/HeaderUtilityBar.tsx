"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ChevronDown, Gem, LayoutDashboard } from "lucide-react";
import { MARCA } from "@/lib/brand";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeToggle } from "../ThemeToggle";
import { SomToggle } from "../SomToggle";
import { NovedadesBell } from "./NovedadesBell";
import type { NovedadesResumen } from "@/lib/novedades";
import { logoutAction } from "@/lib/actions/auth";
import { Avatar } from "@/components/ui/Avatar";
import { DROPDOWN, DROPDOWN_ORIGIN, FAST } from "@/lib/motion";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";

interface HeaderUtilityBarProps {
  userName: string;
  userEmail?: string;
  isAdmin?: boolean;
  userFoto?: string | null;
  novedades: NovedadesResumen;
}

export function HeaderUtilityBar({ userName, userEmail, isAdmin, userFoto, novedades }: HeaderUtilityBarProps) {
  const [showUser, setShowUser] = useState(false);
  const [pending, startTransition] = useTransition();

  const closeAll = () => { setShowUser(false); };

  return (
    <div className="relative hidden md:block" style={{ height: 36, borderBottom: "1px solid var(--border)" }}>
      {/* O vidro fica numa camada à parte: backdrop-filter na própria barra prenderia os menus (z-index e
          o "clicar fora" com position: fixed) dentro dos 36px */}
      <div aria-hidden className="absolute inset-0" style={VIDRO_FOSCO} />
      <div className="relative flex items-center justify-end gap-2 h-full px-4 lg:px-8 max-w-5xl mx-auto">
      <ThemeToggle conTexto />
      <SomToggle conTexto />

      {MARCA.recursos.controleDeAcesso && (
        <Link href="/planes" data-som="clique" className="canto-pilula flex h-7 items-center gap-1.5 rounded-lg px-2 text-xs font-medium no-underline" style={{ color: "var(--text-secondary)" }}>
          <Gem className="h-3.5 w-3.5" aria-hidden="true" />
          Suscripción
        </Link>
      )}

      {/* Novedades */}
      <NovedadesBell resumen={novedades} conTexto />

      {/* User dropdown */}
      <div className="relative">
        <button
          onClick={() => setShowUser((v) => !v)}
          className="canto-pilula flex items-center gap-1.5 h-7 px-2 rounded-lg text-xs font-medium transition-colors"
          style={{
            color: "var(--text-secondary)",
            backgroundColor: showUser ? "var(--bg-surface)" : "transparent",
          }}
        >
          <Avatar nombre={userName} foto={userFoto} className="h-5 w-5 text-[10px]" />
          <span className="hidden sm:inline max-w-[120px] truncate">
            {userName.split(" ")[0]}
          </span>
          <ChevronDown className="h-3 w-3 shrink-0" />
        </button>

        <AnimatePresence>
        {showUser && (
          <>
            <div className="fixed inset-0 z-40" onClick={closeAll} />
            <motion.div
              variants={DROPDOWN} initial="initial" animate="animate" exit="exit"
              transition={FAST}
              className="absolute right-0 top-9 z-50 w-52 rounded-xl border py-1.5 shadow-xl"
              style={{ ...DROPDOWN_ORIGIN, backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
            >
              <div className="px-3 py-2 border-b" style={{ borderColor: "var(--border)" }}>
                <p className="text-xs font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                  {userName}
                </p>
                {userEmail && (
                  <p className="text-xs truncate mt-0.5" style={{ color: "var(--text-muted)" }}>
                    {userEmail}
                  </p>
                )}
              </div>

              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={closeAll}
                  className="flex items-center gap-2 w-full px-3 py-2 text-xs transition-colors hover:bg-bg-subtle"
                  style={{ color: "var(--accent)" }}
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Panel Admin
                </Link>
              )}

              <Link
                href="/mi-cuenta"
                onClick={closeAll}
                className="block w-full px-3 py-2 text-xs transition-colors hover:bg-bg-subtle"
                style={{ color: "var(--text-secondary)" }}
              >
                Mi cuenta
              </Link>

              {MARCA.recursos.controleDeAcesso && (
                <Link href="/planes" onClick={closeAll} className="block w-full px-3 py-2 text-xs transition-colors hover:bg-bg-subtle" style={{ color: "var(--text-secondary)" }}>
                  Planes
                </Link>
              )}

              <div className="my-1 border-t" style={{ borderColor: "var(--border)" }} />

              <button
                disabled={pending}
                onClick={() => { closeAll(); startTransition(() => logoutAction()); }}
                className="w-full text-left px-3 py-2 text-xs disabled:opacity-50 transition-colors hover:bg-bg-subtle"
                style={{ color: "var(--error)" }}
              >
                {pending ? "Saliendo..." : "Cerrar sesión"}
              </button>
            </motion.div>
          </>
        )}
        </AnimatePresence>
      </div>
      </div>
    </div>
  );
}
