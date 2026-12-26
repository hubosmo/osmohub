"use client";

import { useState } from "react";
import { inicialesDe } from "@/lib/perfil";
import { cn } from "@/lib/utils";

// Foto redonda do usuário; sem foto (ou se ela não carregar), as iniciais. O tamanho vem em `className`.
export function Avatar({ nombre, foto, className }: { nombre: string; foto?: string | null; className?: string }) {
  // Guarda qual endereço falhou: uma foto nova tenta de novo
  const [falhou, setFalhou] = useState<string | null>(null);

  return (
    <span className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold text-white", className)} style={{ backgroundColor: "var(--accent)" }}>
      {foto && falhou !== foto ? (
        // eslint-disable-next-line @next/next/no-img-element -- foto externa do Google, sem otimização
        <img src={foto} alt="" referrerPolicy="no-referrer" onError={() => setFalhou(foto)} className="h-full w-full object-cover" />
      ) : (
        inicialesDe(nombre)
      )}
    </span>
  );
}
