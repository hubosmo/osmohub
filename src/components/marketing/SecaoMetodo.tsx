import { RevelarAoRolar } from "@/components/student/RevelarAoRolar";
import { TituloCapa } from "@/components/student/TituloCapa";
import { MARCA, type PassoDoMetodo } from "@/lib/brand";
import { getConteudoPublico } from "@/lib/db/portada";
import { MapaDoMetodo } from "./MapaDoMetodo";
import { PassosDoMetodo } from "./PassosDoMetodo";

// Terceira dobra: como se estuda um tema, direto sobre o fundo (como a primeira, sem cartão em volta)
export async function SecaoMetodo() {
  const { metodo } = MARCA.portada;
  if (!metodo) return null;
  // Os exemplos do popup usam a cor que a matéria tem na plataforma
  const materias = (await getConteudoPublico()).flatMap((curso) => curso.disciplinas.flatMap((unidade) => unidade.areas));
  const passos: PassoDoMetodo[] = metodo.passos.map((passo) =>
    passo.exemplo ? { ...passo, exemplo: { ...passo.exemplo, cor: materias.find((m) => m.nome === passo.exemplo?.materia)?.cor_destaque ?? undefined } } : passo,
  );
  const titulo = MARCA.recursos.tituloCapa ? (
    <TituloCapa como="h2" nome={metodo.titulo} className="text-4xl md:mx-0" />
  ) : (
    <h2 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>{metodo.titulo}</h2>
  );

  return (
    <RevelarAoRolar id="como-se-estuda" className={`mx-auto w-full ${metodo.estilo === "mapa" ? "max-w-7xl" : "max-w-6xl"} scroll-mt-20 px-4 py-8 md:py-16 lg:px-8`} aria-label={metodo.titulo}>
      {metodo.estilo === "mapa"
        ? <MapaDoMetodo passos={passos} unidad={metodo.unidad} volta={metodo.volta} titulo={titulo} />
        : <PassosDoMetodo passos={metodo.passos} titulo={titulo} />}
    </RevelarAoRolar>
  );
}
