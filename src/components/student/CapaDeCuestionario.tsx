import { PortadaMateria } from "@/components/student/PortadaMateria";
import { fonteCapa } from "@/components/student/fonte-capa";
import { MARCA, corValida } from "@/lib/brand";
import { corLegivel } from "@/lib/cor";
import type { Cuestionario } from "@/lib/db/cuestionarios";

// Capa de um cuestionario: a imagem enviada ou, sem ela, a arte da matéria com o nome dela embaixo. Ocupa a altura do
// card pai (o pai define a largura e a posição); é a mesma da lista e dos atalhos «Continúa tu práctica».
export function CapaDeCuestionario({ cuestionario }: { cuestionario: Cuestionario }) {
  const [tema] = cuestionario.temas;
  const escolhida = corValida(tema.cor);
  const cor = escolhida ? corLegivel(escolhida) : "var(--accent)";

  if (cuestionario.capa_url) {
    // eslint-disable-next-line @next/next/no-img-element -- capa externa (Supabase Storage) com proporção definida pelo contêiner
    return <img src={cuestionario.capa_url} alt="" className="absolute inset-0 h-full w-full object-cover" />;
  }
  return (
    <>
      <PortadaMateria materia={tema.area} cor={cor} centrada />
      <span className={`relative line-clamp-2 px-1 pb-2 text-center text-[11px] lowercase leading-tight text-white ${MARCA.recursos.tituloCapa ? fonteCapa.className : "font-bold"}`}>
        {tema.area}
      </span>
    </>
  );
}
