import { fonteCapa } from "@/components/student/fonte-capa";
import { MARCA } from "@/lib/brand";

// Título grande de duas linhas da página inicial (a chamada da abertura e a final): na letra das capas, com a
// segunda linha em destaque; sem a letra das capas, texto comum com a segunda linha na cor de destaque
// `numaLinha`: a segunda linha não quebra e o tamanho acompanha a largura da coluna em que o título está (o pai
// precisa ser um container, ver SecaoChamadaFinal), para a forma de baixo ficar sempre inteira
const TAMANHO = "clamp(2.2rem, 8vw, max(3.6rem, min(4.6rem, 4.6vw - 1.4rem)))";

export function TituloDaChamada({ cima, baixo, como: Titulo = "h2", id, className = "", numaLinha = false }: { cima: string; baixo: string; como?: "h1" | "h2"; id?: string; className?: string; numaLinha?: boolean }) {
  if (!MARCA.recursos.tituloCapa) {
    return (
      <Titulo id={id} className={`text-4xl font-bold leading-tight sm:text-5xl ${className}`} style={{ color: "var(--text-primary)" }}>
        {cima} <span style={{ color: "var(--accent)" }}>{baixo}</span>
      </Titulo>
    );
  }
  return (
    <Titulo
      id={id}
      className={`titulo-capa titulo-capa-chamada ${fonteCapa.className} ${numaLinha ? "[&_.titulo-capa-baixo]:whitespace-nowrap" : ""} ${className}`}
      style={{ fontSize: numaLinha ? `min(${TAMANHO}, 10cqw)` : TAMANHO }}
    >
      <span className="titulo-capa-cima"><span className="texto-reflexo">{cima}</span></span> <span className="titulo-capa-baixo"><span className="texto-reflexo">{baixo}</span></span>
    </Titulo>
  );
}
