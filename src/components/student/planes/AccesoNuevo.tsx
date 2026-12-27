import { getSessionUser } from "@/lib/auth/session";
import { accesosRecientes } from "@/lib/db/prueba";
import { formatarVencimento } from "@/lib/accesos";
import { MARCA } from "@/lib/brand";
import { FelicitacionDeCompra } from "./FelicitacionDeCompra";

// No layout do aluno: se o admin liberou ou renovou um acesso nos últimos dias, mostra os parabéns
export async function AccesoNuevo() {
  if (!MARCA.recursos.controleDeAcesso) return null;
  const user = await getSessionUser();
  if (!user?.email) return null;
  const novos = await accesosRecientes(user.email).catch(() => []);
  if (novos.length === 0) return null;
  const vence = new Date(Math.max(...novos.map((a) => a.venceEm.getTime())));
  return (
    <FelicitacionDeCompra
      marca={novos.map((a) => `${a.curso}:${a.venceEm.getTime()}`).sort().join("|")}
      materias={novos.map((a) => a.nome)}
      vence={formatarVencimento(vence)}
    />
  );
}
