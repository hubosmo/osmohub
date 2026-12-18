import { partirNome } from "@/lib/titulo-capa";
import { fonteCapa } from "./fonte-capa";

// Título no estilo das capas da Oxígeno: duas formas arredondadas com a fonte New Era Casual, a de cima em
// minúsculas e a de baixo em MAIÚSCULAS. Ao entrar na página, uma desce e a outra sobe até se encaixarem
// (CSS puro, .titulo-capa em globals.css).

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
