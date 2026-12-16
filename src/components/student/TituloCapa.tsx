import { fonteCapa } from "./fonte-capa";

// Título no estilo das capas da Oxígeno: duas formas arredondadas com a fonte New Era Casual, a de cima em
// minúsculas e a de baixo em MAIÚSCULAS. Ao entrar na página, uma desce e a outra sobe até se encaixarem
// (CSS puro, .titulo-capa em globals.css).

// Quebra o nome em duas linhas: a última palavra vai para baixo ("crecimiento y" / "DESARROLLO"). Final curto
// (ex. "Sociedad II") leva também a palavra anterior. Nome de uma palavra só fica só com a forma de baixo.
function partirNome(nome: string, embaixo?: number): [string, string] {
  const palavras = nome.trim().split(/\s+/);
  const noFim = embaixo ?? (palavras.length > 2 && palavras[palavras.length - 1].length <= 3 ? 2 : 1);
  return [palavras.slice(0, -noFim).join(" "), palavras.slice(-noFim).join(" ")];
}

// `corBaixo` troca a cor da forma de baixo (ex.: a cor da matéria); sem ela, a cor de destaque.
// `palavrasEmBaixo` força quantas palavras vão para a forma de baixo
export function TituloCapa({ nome, className = "", como: Titulo = "h1", corBaixo, palavrasEmBaixo }: { nome: string; className?: string; como?: "h1" | "h2" | "span"; corBaixo?: string; palavrasEmBaixo?: number }) {
  const [cima, baixo] = partirNome(nome, palavrasEmBaixo);
  return (
    <Titulo className={`titulo-capa ${fonteCapa.className} ${className}`}>
      {cima && <span className="titulo-capa-cima"><span className="texto-reflexo">{cima}</span></span>}{" "}
      <span className="titulo-capa-baixo" style={corBaixo ? { backgroundColor: corBaixo } : undefined}><span className="texto-reflexo">{baixo}</span></span>
    </Titulo>
  );
}
