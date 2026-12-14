import { RevelarAoRolar } from "@/components/student/RevelarAoRolar";
import { TituloCapa } from "@/components/student/TituloCapa";
import { MARCA } from "@/lib/brand";
import { PassosDoMetodo } from "./PassosDoMetodo";

// Terceira dobra: como se estuda um tema, direto sobre o fundo (como a primeira, sem cartão em volta)
export function SecaoMetodo() {
  const { metodo } = MARCA.portada;
  if (!metodo) return null;

  return (
    <RevelarAoRolar id="como-se-estuda" className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-8 md:py-16 lg:px-8" aria-label={metodo.titulo}>
      <PassosDoMetodo
        passos={metodo.passos}
        titulo={MARCA.recursos.tituloCapa ? (
          <TituloCapa como="h2" nome={metodo.titulo} className="text-4xl md:mx-0" />
        ) : (
          <h2 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>{metodo.titulo}</h2>
        )}
      />
    </RevelarAoRolar>
  );
}
