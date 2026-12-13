import type { Metadata } from "next";
import Link from "next/link";
import { Gamepad2 } from "lucide-react";
import { EstadoVazio, CLASSE_ACAO_VAZIO } from "@/components/student/EstadoVazio";
import { nomeDoNivel } from "@/lib/brand";

export const metadata: Metadata = { title: "Simulaciones" };

// Ainda sem simulações: a página existe para o link do menu não cair em 404
export default function SimulacionesPage() {
  return (
    <div className="mx-auto max-w-2xl py-8">
      <h1 className="sr-only">Simulaciones</h1>
      <EstadoVazio
        selo={["muy", "pronto"]}
        icone={Gamepad2}
        texto="Estamos preparando las simulaciones para que practiques lo que estudias. Mientras tanto, sigue con tus temas."
        acao={
          <Link href="/cursos" className={CLASSE_ACAO_VAZIO}>
            Ver {nomeDoNivel("curso", { plural: true, minusculo: true })}
          </Link>
        }
      />
    </div>
  );
}
