"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Pendente: confere de novo a cada 5 s. Aprovado: recarrega uma vez, para o layout mostrar os parabéns do acesso novo
export function AguardarPago({ estado }: { estado: "aprobado" | "pendiente" | "fallido" }) {
  const router = useRouter();
  useEffect(() => {
    if (estado === "fallido") return;
    if (estado === "aprobado") {
      const chave = "pago_refrescado";
      if (sessionStorage.getItem(chave) === location.search) return;
      sessionStorage.setItem(chave, location.search);
      router.refresh();
      return;
    }
    const relogio = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(relogio);
  }, [estado, router]);
  return null;
}
