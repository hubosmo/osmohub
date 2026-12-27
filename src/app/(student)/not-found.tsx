import { AvisoDeErro } from "@/components/layout/erro/AvisoDeErro";

// `notFound()` na área do aluno (matéria ou tema que não existe): o menu continua em volta
export default function NotFound() {
  return <AvisoDeErro tipo="no-encontrada" />;
}
