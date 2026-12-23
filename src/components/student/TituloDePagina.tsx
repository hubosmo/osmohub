import { TituloCapa } from "@/components/student/TituloCapa";
import { MARCA } from "@/lib/brand";

// Título das páginas do menu (Videos, Cuestionarios, Simulaciones, Mi plan). Onde a marca tem o título de capa
// (Oxígeno) são as duas formas das capas, «cima» em minúsculas e «BAIXO» em maiúsculas; nas outras, o `h1` simples
// com `simples`.
export function TituloDePagina({ cima, baixo, simples, className = "mb-2" }: { cima: string; baixo: string; simples: string; className?: string }) {
  if (MARCA.recursos.tituloCapa) {
    return <TituloCapa nome={`${cima} ${baixo}`} palavrasEmBaixo={baixo.trim().split(/\s+/).length} className={`items-start text-left ${className}`} />;
  }
  return <h1 className={`entra text-2xl font-bold ${className}`} style={{ color: "var(--text-primary)" }}>{simples}</h1>;
}
