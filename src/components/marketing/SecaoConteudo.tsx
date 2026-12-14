import { RevelarAoRolar } from "@/components/student/RevelarAoRolar";
import { TituloCapa } from "@/components/student/TituloCapa";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { MARCA } from "@/lib/brand";
import { getConteudoPublico } from "@/lib/db/portada";
import { FiltroDeMaterias } from "./FiltroDeMaterias";
import { montarMaterias } from "./montar-materias";

const TITULO = "lo que vas a estudiar";

// Segunda dobra: as matérias e as unidades de cada uma, lidas do banco
export async function SecaoConteudo() {
  if (!MARCA.portada.disciplinas) return null;
  const materias = montarMaterias(await getConteudoPublico());
  if (materias.length === 0) return null;

  return (
    <RevelarAoRolar id="contenido" className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 pb-12 lg:px-8 2xl:max-w-[84rem]" aria-label={TITULO}>
      <div className="relative flex flex-col gap-5 px-4 py-8 lg:px-8">
        {/* O vidro fica numa camada atrás: com backdrop-filter no pai, o popup (fixed) ficaria preso dentro dele */}
        <div aria-hidden="true" className="absolute inset-0 rounded-3xl border border-[var(--border)]" style={VIDRO_FOSCO} />
        {MARCA.recursos.tituloCapa ? (
          <TituloCapa como="h2" nome={TITULO} className="relative mx-auto" />
        ) : (
          <h2 className="relative text-center text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{TITULO}</h2>
        )}
        <FiltroDeMaterias materias={materias} />
      </div>
    </RevelarAoRolar>
  );
}
