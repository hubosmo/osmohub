import { corValida } from "@/lib/brand";
import { corLegivel } from "@/lib/cor";

// Pinta a interface inteira (botões, links, o "o₂" do logo) com a cor do curso aberto.
// Na Oxígeno cada disciplina tem a sua cor (manual da marca, "Variaciones"). Os layouts de /cursos/[curso],
// [disciplina] e [area] usam isto, cada um com a cor do seu nível: o <style> mais interno vem depois no HTML e
// ganha, então vale a cor mais específica (área > UP > disciplina). Nível sem cor própria não renderiza nada.
// É um <style> renderizado no servidor: vale desde o primeiro quadro (sem piscar) e some ao sair do curso.
// O seletor repete :root para ganhar dos temas da marca em globals.css, nos dois temas.
//
// Junto com a cor vai o nome do nível (--marca-nivel), que o logo escreve embaixo do "o₂" (ex. "biología"),
// como nas variações do manual. Como está no mesmo <style>, o nome sempre é o do nível que deu a cor.
export function CorDoCurso({ cor, nome }: { cor: string | null; nome?: string | null }) {
  const escolhida = corValida(cor);
  if (!escolhida) return null;
  // Cores claras demais são escurecidas para o texto branco de botões e selos continuar legível
  const c = corLegivel(escolhida);
  const rotulo = nome ? `\n  --marca-nivel: "${textoCss(rotuloDoLogo(nome))}";` : "";
  const css = `:root:root[data-brand], :root:root[data-brand][data-theme="light"] {
  --accent: ${c};
  --accent-hover: color-mix(in srgb, ${c} 85%, black);
  --accent-subtle: color-mix(in srgb, ${c} 13%, transparent);${rotulo}
}`;
  return <style>{css}</style>;
}

// Minúsculas como no manual ("biología"), mas siglas continuam em maiúsculas ("UP 01")
function rotuloDoLogo(nome: string): string {
  return nome
    .trim()
    .split(/\s+/)
    .map((p) => (/^[A-ZÁÉÍÓÚÑ]{2}/.test(p) ? p : p.toLocaleLowerCase("es")))
    .join(" ");
}

// Texto seguro dentro de uma string CSS: escapa aspas e barras, e "<" (para nunca fechar o <style>)
function textoCss(t: string): string {
  return t.replace(/[\r\n]+/g, " ").replace(/[\\"]/g, "\\$&").replace(/</g, "\\3c ");
}
