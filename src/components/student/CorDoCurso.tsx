import { corValida } from "@/lib/brand";

// Pinta a interface inteira (botões, links, o "o₂" do logo) com a cor do curso aberto.
// Na Oxígeno cada disciplina tem a sua cor (manual da marca, "Variaciones"). Os layouts de /cursos/[curso],
// [disciplina] e [area] usam isto, cada um com a cor do seu nível: o <style> mais interno vem depois no HTML e
// ganha, então vale a cor mais específica (área > UP > disciplina). Nível sem cor própria não renderiza nada.
// É um <style> renderizado no servidor: vale desde o primeiro quadro (sem piscar) e some ao sair do curso.
// O seletor repete :root para ganhar dos temas da marca em globals.css, nos dois temas.
export function CorDoCurso({ cor }: { cor: string | null }) {
  const c = corValida(cor);
  if (!c) return null;
  const css = `:root:root[data-brand], :root:root[data-brand][data-theme="light"] {
  --accent: ${c};
  --accent-hover: color-mix(in srgb, ${c} 85%, black);
  --accent-subtle: color-mix(in srgb, ${c} 13%, transparent);
}`;
  return <style>{css}</style>;
}
