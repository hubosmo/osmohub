"use client";

import { Fallo, type PropsDeFalha } from "@/components/layout/erro/Fallo";

// Falha numa página do aluno: o menu continua em volta
export default function Error(props: PropsDeFalha) {
  return <Fallo {...props} />;
}
