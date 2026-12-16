import Link from "next/link";
import { RevelarAoRolar } from "@/components/student/RevelarAoRolar";
import { MARCA } from "@/lib/brand";
import { ContatosDaMarca } from "./ContatosDaMarca";
import { TituloDaChamada } from "./TituloDaChamada";

// Última dobra, no desenho da abertura: o título grande à direita e, à esquerda, o convite, os botões e os
// contatos (no celular o título vem primeiro). Textos e contatos em MARCA.portada.chamadaFinal
export function SecaoChamadaFinal() {
  const { chamadaFinal } = MARCA.portada;
  if (!chamadaFinal) return null;
  const [cima, baixo] = chamadaFinal.titulo;

  return (
    <RevelarAoRolar className="mx-auto grid w-full max-w-6xl items-center gap-8 px-4 py-12 md:grid-cols-[1.15fr_1fr] md:gap-10 md:py-20 lg:px-8 2xl:max-w-[84rem]" aria-label={`${cima} ${baixo}`}>
      <div className="flex justify-center text-center [container-type:inline-size] md:order-2">
        <TituloDaChamada cima={cima} baixo={baixo} numaLinha />
      </div>

      <div className="flex flex-col items-center gap-6 text-center md:order-1 md:items-start md:text-left">
        <p className="max-w-md text-balance text-base leading-relaxed sm:text-lg 2xl:max-w-lg 2xl:text-xl" style={{ color: "var(--text-secondary)" }}>{chamadaFinal.texto}</p>
        <div className="flex w-full items-center gap-1 sm:w-auto sm:gap-3">
          <Link href="/cadastro" className="btn-capa flex-1 whitespace-nowrap rounded-xl px-4 py-3.5 text-center text-sm font-bold uppercase tracking-wide text-white sm:flex-none sm:px-8" style={{ backgroundColor: "var(--accent)" }}>
            Probá gratis
          </Link>
          <Link href="/login" className="breadcrumb-link shrink-0 whitespace-nowrap px-3 py-3 text-sm font-semibold sm:px-4">
            Ya tengo cuenta
          </Link>
        </div>
        <ContatosDaMarca />
      </div>
    </RevelarAoRolar>
  );
}
