import type { DadosFundo } from "@/lib/fundos";

// Fundo fixo de tela enviado pelo admin (um por tema e aparelho), do curso/disciplina ou de uma área. É CSS puro:
// o navegador só baixa a imagem da combinação em uso. Sem imagem para o celular usa a do computador. A camada da
// área fica por cima da do curso; tema em que ela não tem imagem continua mostrando a do curso, e sem nenhuma fica
// só a cor de fundo (uma imagem escura no tema claro atrapalharia a leitura).
// `classe` precisa ser diferente em cada camada presente na mesma tela.
export function FundoDeTela({ fundo, classe }: { fundo: DadosFundo | null | undefined; classe: "fundo-curso" | "fundo-area" }) {
  if (!fundo || (!fundo.fundo_url && !fundo.fundo_url_light && !fundo.fundo_mobile_url && !fundo.fundo_mobile_url_light)) return null;
  const desfoque = fundo.fundo_desfoque;

  const escuro = `:root:not([data-theme="light"]) .${classe}`;
  const claro = `:root[data-theme="light"] .${classe}`;
  const regra = (seletor: string, url: string | null) =>
    url ? `${seletor} { display: block; background-image: url("${encodeURI(decodeURI(url)).replace(/["<>]/g, "")}"); }` : "";

  const css = [
    `.${classe} { display: none; position: fixed; z-index: -10; pointer-events: none; background-size: cover; background-position: center; inset: ${-desfoque * 3}px;${desfoque ? ` filter: blur(${desfoque}px);` : ""} }`,
    regra(escuro, fundo.fundo_url),
    regra(claro, fundo.fundo_url_light),
    `@media (max-width: 767px) { ${regra(escuro, fundo.fundo_mobile_url)} ${regra(claro, fundo.fundo_mobile_url_light)} }`,
  ].join("\n");

  return (
    <>
      <style>{css}</style>
      <div aria-hidden className={classe} />
    </>
  );
}
