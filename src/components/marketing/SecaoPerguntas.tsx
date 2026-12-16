import { RevelarAoRolar } from "@/components/student/RevelarAoRolar";
import { TituloCapa } from "@/components/student/TituloCapa";
import { MARCA } from "@/lib/brand";
import { ListaDePerguntas } from "./ListaDePerguntas";

// Perguntas frequentes, depois dos preços: tira as dúvidas de quem está decidindo (textos em MARCA.portada.perguntas)
export function SecaoPerguntas() {
  const { perguntas } = MARCA.portada;
  if (!perguntas) return null;

  return (
    <RevelarAoRolar id="preguntas" className="mx-auto w-full max-w-3xl scroll-mt-20 px-4 py-8 md:py-16 lg:px-8" aria-label={perguntas.titulo}>
      <div className="mb-6 flex justify-center">
        {MARCA.recursos.tituloCapa ? (
          <TituloCapa como="h2" nome={perguntas.titulo} className="text-4xl" />
        ) : (
          <h2 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>{perguntas.titulo}</h2>
        )}
      </div>
      <ListaDePerguntas itens={perguntas.itens} />
    </RevelarAoRolar>
  );
}
