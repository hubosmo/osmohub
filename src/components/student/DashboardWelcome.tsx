"use client";

import type { ReactNode } from "react";
import { useUser } from "@/components/providers/UserProvider";

// `nivel` é o selo do nível do aluno, que vem pronto do servidor e fica ao lado do nome
export function DashboardWelcome({ nivel }: { nivel?: ReactNode }) {
  const { userName } = useUser();

  return (
    // No celular: a saudação numa linha e, embaixo, o nome com o nível. No computador, tudo em uma linha.
    <div className="flex flex-wrap items-center justify-center gap-x-2 sm:gap-y-2">
      <h1 className="contents font-light" style={{ color: "var(--text-primary)" }}>
        <span className="basis-full text-center text-sm sm:basis-auto sm:text-3xl">¡Bienvenido de nuevo,</span>
        <span className="min-w-0 text-base sm:text-3xl">
          <span className="font-bold marca-nome">{userName}</span>!
        </span>
      </h1>
      {nivel}
    </div>
  );
}
