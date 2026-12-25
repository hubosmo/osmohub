import Link from "next/link";
import { BarraPublica } from "@/components/marketing/BarraPublica";
import { FundoPublico } from "@/components/marketing/FundoPublico";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { ATUALIZADO_EM, type DocumentoLegal } from "@/lib/legal/comum";

const texto = { color: "var(--text-secondary)" };
const titulo = { color: "var(--text-primary)" };

// Moldura das páginas /terminos e /privacidad (ADR 0043)
export function PaginaLegal({ documento, outra }: { documento: DocumentoLegal; outra: { href: string; nome: string } }) {
  return (
    <div className="flex min-h-screen flex-col">
      <FundoPublico />
      <BarraPublica />
      <main className="flex-1 px-4 py-8 sm:py-12">
        <article className="mx-auto max-w-3xl rounded-2xl border border-[var(--border)] px-5 py-8 sm:px-10" style={VIDRO_FOSCO}>
          <h1 className="text-2xl font-bold sm:text-3xl" style={titulo}>{documento.titulo}</h1>
          <p className="mt-2 text-xs" style={texto}>Última actualización: {ATUALIZADO_EM}</p>
          <p className="mt-5 text-sm leading-relaxed" style={texto}>{documento.intro}</p>

          {documento.secoes.map((s) => (
            <section key={s.titulo} className="mt-8 flex flex-col gap-3 text-sm leading-relaxed" style={texto}>
              <h2 className="text-lg font-semibold" style={titulo}>{s.titulo}</h2>
              {s.paragrafos?.map((p) => <p key={p}>{p}</p>)}
              {s.itens && (
                <ul className="flex list-disc flex-col gap-2 pl-5">
                  {s.itens.map((i) => <li key={i}>{i}</li>)}
                </ul>
              )}
              {s.fecho && <p>{s.fecho}</p>}
            </section>
          ))}

          <p className="mt-10 text-sm">
            <Link href={outra.href} className="font-semibold hover:opacity-75" style={{ color: "var(--accent)" }}>{outra.nome} →</Link>
          </p>
        </article>
      </main>
    </div>
  );
}
