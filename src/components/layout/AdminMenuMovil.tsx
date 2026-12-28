"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, LogOut, Menu, Monitor, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { logoutAction } from "@/lib/actions/auth";
import { MARCA } from "@/lib/brand";
import { OVERLAY, SMOOTH } from "@/lib/motion";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { GRUPOS_ADMIN, itemAtivo, type ItemAdmin } from "./admin-nav";

const ITEM = "canto-pilula flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors";

function ItemDoMenu({ item, ativo, onClick }: { item: ItemAdmin; ativo: boolean; onClick: () => void }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onClick}
      aria-current={ativo ? "page" : undefined}
      className={ITEM}
      style={{
        color: ativo ? "var(--accent)" : item.movil ? "var(--text-secondary)" : "var(--text-muted)",
        backgroundColor: ativo ? "color-mix(in srgb, var(--accent) 12%, transparent)" : "transparent",
      }}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      {item.label}
    </Link>
  );
}

// Admin no celular: barra no topo com o botão de menu, que abre a gaveta lateral como na plataforma do aluno.
// Em cima as páginas feitas para o celular; embaixo as de conteúdo, que funcionam melhor no computador
export function AdminMenuMovil() {
  const [aberto, setAberto] = useState(false);
  const pathname = usePathname();
  const [saindo, iniciar] = useTransition();
  const fechar = () => setAberto(false);

  return (
    <div className="flex flex-1 items-center gap-3 md:hidden">
      <button
        type="button"
        onClick={() => setAberto(true)}
        aria-label="Abrir menú"
        aria-expanded={aberto}
        className="flex h-9 w-9 items-center justify-center rounded-lg"
        style={{ color: "var(--text-secondary)" }}
      >
        <Menu className="h-5 w-5" />
      </button>
      <Link href="/admin" className="text-lg font-bold text-accent-brand">
        {MARCA.nome} <span className="ml-0.5 text-xs font-normal text-text-muted">Admin</span>
      </Link>

      <AnimatePresence>
        {aberto && (
          <>
            <motion.div
              variants={OVERLAY} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.2 }}
              className="fixed inset-0 z-30 bg-black/40 md:hidden"
              onClick={fechar}
            />
            <motion.div
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={SMOOTH}
              data-som="barra"
              role="dialog"
              aria-label="Menú del panel"
              className="fixed left-0 top-0 z-40 flex h-full w-72 max-w-[85vw] flex-col shadow-2xl md:hidden"
              style={VIDRO_FOSCO}
            >
              <div className="flex h-14 items-center justify-between border-b px-4" style={{ borderColor: "var(--border)" }}>
                <Link href="/admin" onClick={fechar} className="text-lg font-bold text-accent-brand">
                  {MARCA.nome} <span className="ml-0.5 text-xs font-normal text-text-muted">Admin</span>
                </Link>
                <button type="button" onClick={fechar} aria-label="Cerrar menú" style={{ color: "var(--text-muted)" }}>
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="rolagem-sistema flex flex-1 flex-col gap-0.5 overflow-y-auto p-3">
                {GRUPOS_ADMIN.map((grupo, g) => (
                  <div key={grupo.titulo} className={`flex flex-col gap-0.5 ${g ? "mt-4" : ""}`}>
                    <p className="flex items-center gap-1.5 px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                      {grupo.titulo}
                      {g > 0 && <span className="flex items-center gap-1 font-normal normal-case tracking-normal"><Monitor className="h-3.5 w-3.5" aria-hidden="true" /> mejor en la computadora</span>}
                    </p>
                    {grupo.itens.map((item) => (
                      <ItemDoMenu key={item.href} item={item} ativo={itemAtivo(pathname, item.href)} onClick={fechar} />
                    ))}
                  </div>
                ))}
              </nav>

              <div className="flex flex-col gap-2 border-t p-4" style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center justify-between pb-2">
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>Apariencia</span>
                  <ThemeToggle />
                </div>
                <Link href="/dashboard" onClick={fechar} className={ITEM} style={{ color: "var(--text-secondary)", border: "1px solid var(--border)" }}>
                  <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" /> Volver a la plataforma
                </Link>
                <button
                  type="button"
                  disabled={saindo}
                  onClick={() => iniciar(() => logoutAction())}
                  className={`${ITEM} justify-center disabled:opacity-50`}
                  style={{ color: "var(--error)", border: "1px solid var(--error)" }}
                >
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" /> {saindo ? "Saliendo…" : "Cerrar sesión"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
