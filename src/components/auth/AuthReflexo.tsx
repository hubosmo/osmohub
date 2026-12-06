"use client";

import { useEffect, useState } from "react";

// Reflexo das telas de login/cadastro: uma faixa de luz em diagonal que alterna entre dois pontos.
// Ao abrir o site ela desce da origem (alto, à esquerda) até o canto inferior direito e fica lá, suave.
// A cada troca de tela de auth (login → cadastro → ...) ela faz o caminho inverso: volta à origem, depois desce de novo.
// Cada tela monta o próprio AuthShell; a posição atual vive no módulo, então sobrevive à troca de tela,
// e um recarregamento da página recomeça da origem (o servidor também desenha a "ida", sem diferença na hidratação).
let posicaoAtual: "origem" | "fim" = "origem";

export function AuthReflexo() {
  // Decidido uma vez, ao montar a tela: digitar nos campos redesenha o AuthShell, e recalcular aqui
  // inverteria a direção (posicaoAtual já foi atualizada) e dispararia o reflexo a cada letra
  const [destino] = useState<"origem" | "fim">(() => (posicaoAtual === "origem" ? "fim" : "origem"));

  useEffect(() => {
    posicaoAtual = destino;
  }, [destino]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className={`auth-reflexo ${destino === "fim" ? "auth-reflexo-ida" : "auth-reflexo-volta"}`} />
    </div>
  );
}
