"use client";

import { useLocalStorageValue } from "@/hooks/useStoredValue";
import { CHAVE_SOM, tocarSom } from "@/lib/sons";

// Sons ligados ou desligados, lembrado no aparelho. Ao ligar, toca um toque de confirmação.
export function useSom(): [boolean, () => void] {
  const [valor, gravar] = useLocalStorageValue(CHAVE_SOM);
  const ligado = valor !== "off";

  function alternar() {
    gravar(ligado ? "off" : "on");
    if (!ligado) tocarSom("selecao");
  }

  return [ligado, alternar];
}
