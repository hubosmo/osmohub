import localFont from "next/font/local";

// Título no estilo das capas da Oxígeno: duas formas arredondadas com a fonte New Era Casual, a de cima em
// minúsculas e a de baixo em MAIÚSCULAS. Ao entrar na página, uma desce e a outra sobe até se encaixarem
// (CSS puro, .titulo-capa em globals.css). preload: false para a fonte só ser baixada onde o título aparece.
const fonteCapa = localFont({ src: "../../fonts/new-era-casual-bold.ttf", display: "swap", preload: false });

// Quebra o nome em duas linhas: a última palavra vai para baixo ("crecimiento y" / "DESARROLLO"). Final curto
// (ex. "Sociedad II") leva também a palavra anterior. Nome de uma palavra só fica só com a forma de baixo.
function partirNome(nome: string): [string, string] {
  const palavras = nome.trim().split(/\s+/);
  const noFim = palavras.length > 2 && palavras[palavras.length - 1].length <= 3 ? 2 : 1;
  return [palavras.slice(0, -noFim).join(" "), palavras.slice(-noFim).join(" ")];
}

export function TituloCapa({ nome, className = "" }: { nome: string; className?: string }) {
  const [cima, baixo] = partirNome(nome);
  return (
    <h1 className={`titulo-capa ${fonteCapa.className} ${className}`}>
      {cima && <span className="titulo-capa-cima">{cima}</span>}{" "}
      <span className="titulo-capa-baixo">{baixo}</span>
    </h1>
  );
}
