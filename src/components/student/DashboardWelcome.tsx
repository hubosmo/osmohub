"use client";

import type { ReactNode } from "react";
import { useUser } from "@/components/providers/UserProvider";

// `nivel` é o selo do nível do aluno, que vem pronto do servidor e fica ao lado do nome
export function DashboardWelcome({ nivel }: { nivel?: ReactNode }) {
  const { userName } = useUser();

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
      <h1 className="text-center text-2xl font-light sm:text-3xl" style={{ color: "var(--text-primary)" }}>
        ¡Bienvenido de nuevo,{" "}
        <span className="font-bold marca-nome">{userName}</span>!
      </h1>
      {nivel}
    </div>
  );
}
