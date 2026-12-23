import { partirNome } from "@/lib/titulo-capa";
import { fonteCapa } from "./fonte-capa";

// Título no estilo das capas da Oxígeno: duas formas arredondadas com a fonte New Era Casual, a de cima em
// minúsculas e a de baixo em MAIÚSCULAS. Ao entrar na página, uma desce e a outra sobe até se encaixarem
// (CSS puro, .titulo-capa em globals.css).

// `corBaixo` troca a cor da forma de baixo (ex.: a cor da matéria); sem ela, a cor de destaque.
// `palavrasEmBaixo` força quantas palavras vão para a forma de baixo
// A forma de cima sempre cabe dentro da de baixo (como no modelo das capas): se o texto de cima for largo demais para o
// de baixo, a fonte dele diminui. Larguras estimadas em em, medidas na fonte das capas (minúsculas ≈ 0,62 por letra
// e maiúsculas ≈ 0,79, mais o recheio de cada forma); `FOLGA` deixa a de cima um pouco mais estreita que a de baixo.
const TAMANHO_CIMA = 0.82;
const FOLGA = 0.9;
function tamanhoDaForma(cima: string, baixo: string): number {
  const larguraCima = cima.length * 0.62 + 1.4;
  const larguraBaixo = baixo.length * 0.79 + 1.2;
  return Math.min(TAMANHO_CIMA, (FOLGA * larguraBaixo) / larguraCima);
}

export function TituloCapa({ nome, className = "", como: Titulo = "h1", corBaixo, palavrasEmBaixo }: { nome: string; className?: string; como?: "h1" | "h2" | "span"; corBaixo?: string; palavrasEmBaixo?: number }) {
  const [cima, baixo] = partirNome(nome, palavrasEmBaixo);
  const tamanhoCima = tamanhoDaForma(cima, baixo);
  return (
    <Titulo className={`titulo-capa ${fonteCapa.className} ${className}`}>
      {cima && <span className="titulo-capa-cima" style={tamanhoCima < TAMANHO_CIMA ? { fontSize: `${tamanhoCima}em` } : undefined}><span className="texto-reflexo">{cima}</span></span>}{" "}
      <span className="titulo-capa-baixo" style={corBaixo ? { backgroundColor: corBaixo } : undefined}><span className="texto-reflexo">{baixo}</span></span>
    </Titulo>
  );
}
