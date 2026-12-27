import { RevelarAoRolar } from "@/components/student/RevelarAoRolar";
import { TituloCapa } from "@/components/student/TituloCapa";
import { MARCA } from "@/lib/brand";
import { getCotacaoDoReal } from "@/lib/cotacao";
import { getConteudoPublico } from "@/lib/db/portada";
import { mercadoPagoLigado } from "@/lib/pagos/mercadopago";
import { CarritoDeLaPortada } from "./CarritoDeLaPortada";
import { materiasDoPlano } from "./montar-materias";

// Preços, direto sobre o fundo: o aluno monta o plano escolhendo as matérias pelas capas. As matérias e as unidades
// vêm do banco (matéria nova entra sozinha); a anunciada na marca que ainda não está publicada, ou a que não tem
// nenhuma unidade publicada, aparece como «próximamente»
export async function SecaoPrecos() {
  const { precos, disciplinas } = MARCA.portada;
  if (!precos) return null;

  const [cursos, cotacao] = await Promise.all([getConteudoPublico(), getCotacaoDoReal()]);
  // O que está «próximamente» não vai para o carrinho no site publicado; no computador de quem desenvolve vai, para
  // dar para ver o efeito com mais de uma carta
  const testando = process.env.NODE_ENV === "development";
  const materias = materiasDoPlano(cursos, disciplinas?.nomes ?? [], testando);
  if (materias.length === 0) return null;

  return (
    <RevelarAoRolar id="precios" className="mx-auto w-full max-w-3xl scroll-mt-20 px-4 py-8 lg:px-8" aria-label={precos.titulo}>
      <CarritoDeLaPortada
        precos={precos}
        materias={materias}
        cotacao={cotacao}
        mercadoPago={mercadoPagoLigado()}
        titulo={MARCA.recursos.tituloCapa ? (
          <TituloCapa como="h2" nome={precos.titulo} className="text-4xl" />
        ) : (
          <h2 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>{precos.titulo}</h2>
        )}
      />
    </RevelarAoRolar>
  );
}
