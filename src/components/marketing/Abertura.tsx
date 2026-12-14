import { Fragment, type CSSProperties } from "react";
import Link from "next/link";
import { fonteCapa } from "@/components/student/fonte-capa";
import { MARCA } from "@/lib/brand";
import { cascata } from "@/lib/motion";
import { AtomoDeRecursos } from "./AtomoDeRecursos";

// Primeira dobra: a chamada, o que a plataforma entrega e o botão principal
export function Abertura() {
  const { disciplinas, titulo: [cima, baixo], texto, atomo } = MARCA.portada;
  // Sem átomo (marca sem recursos listados) o texto fica sozinho, no centro
  const comAtomo = atomo.length > 0;

  return (
    <section className={`mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-12 md:py-6 lg:px-8 2xl:max-w-[84rem] ${comAtomo ? "md:grid-cols-[1fr_1.15fr]" : "justify-items-center"}`} aria-labelledby="chamada">
      <div className={`flex flex-col items-center gap-6 text-center ${comAtomo ? "md:items-start md:text-left" : ""}`}>
        {MARCA.recursos.tituloCapa ? (
          <h1 id="chamada" className={`titulo-capa titulo-capa-chamada ${fonteCapa.className}`} style={{ fontSize: "clamp(2.2rem, 8vw, max(3.6rem, min(4.6rem, 4.6vw - 1.4rem)))" }}>
            <span className="titulo-capa-cima"><span className="texto-reflexo">{cima}</span></span> <span className="titulo-capa-baixo"><span className="texto-reflexo">{baixo}</span></span>
          </h1>
        ) : (
          <h1 id="chamada" className="entra text-4xl font-bold leading-tight sm:text-5xl" style={{ color: "var(--text-primary)" }}>
            {cima} <span style={{ color: "var(--accent)" }}>{baixo}</span>
          </h1>
        )}

        {/* Na letra das capas, grifadas: diz para quem é sem virar etiqueta */}
        {disciplinas && (
          <p className={`entra -my-1 text-xl leading-relaxed sm:text-2xl 2xl:text-3xl ${MARCA.recursos.tituloCapa ? fonteCapa.className : "font-bold"}`} style={{ color: "var(--text-primary)", ...cascata(3) }}>
            {disciplinas.nomes.map((nome, i) => (
              <Fragment key={nome}>
                {i > 0 && " + "}
                <span className="marca-nome whitespace-nowrap lowercase">
                  <span className="texto-reflexo" style={{ "--vez": i } as CSSProperties}>{nome}</span>
                </span>
              </Fragment>
            ))}
            <span className="whitespace-nowrap" style={{ color: "var(--text-muted)" }}>, {disciplinas.ano}</span>
          </p>
        )}

        <p className="entra max-w-md text-base leading-relaxed sm:text-lg 2xl:max-w-lg 2xl:text-xl" style={{ color: "var(--text-secondary)", ...cascata(4) }}>
          {texto}
        </p>

        <div className="entra flex w-full items-center gap-1 sm:w-auto sm:gap-3" style={cascata(6)}>
          <Link href="/cadastro" className="btn-capa flex-1 whitespace-nowrap rounded-xl px-4 py-3.5 text-center text-sm font-bold uppercase tracking-wide text-white sm:flex-none sm:px-8" style={{ backgroundColor: "var(--accent)" }}>
            Probá gratis
          </Link>
          <Link href="/login" className="breadcrumb-link shrink-0 whitespace-nowrap px-3 py-3 text-sm font-semibold sm:px-4">
            Ya tengo cuenta
          </Link>
        </div>
      </div>

      {comAtomo && <AtomoDeRecursos recursos={atomo} />}
    </section>
  );
}
