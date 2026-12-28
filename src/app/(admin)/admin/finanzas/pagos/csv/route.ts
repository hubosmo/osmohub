import { getAdminUser } from "@/lib/auth/admin";
import { MARCA } from "@/lib/brand";
import { pagosParaCsv } from "@/lib/db/pagos-lista";
import { lerFiltrosPago } from "@/lib/pagos-filtros";

// CSV dos pagamentos filtrados (para o contador ou uma planilha). Rota fora do layout do admin: confere o admin
// aqui mesmo. Separador «;» e BOM UTF-8, que é como o Excel em espanhol abre sem bagunçar acentos e colunas.

const CABECALHO = ["fecha", "email", "nombre", "materias", "plan", "debito_automatico", "moneda", "monto", "estado", "proveedor", "id_pago_proveedor", "id_interno"];

const dataHora = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Argentina/Buenos_Aires", dateStyle: "short", timeStyle: "short" });

// Aspas em tudo que é texto; fórmula no começo (=, +, -, @) vira texto para a planilha não executar
function celula(valor: string | number): string {
  if (typeof valor === "number") return String(valor);
  const seguro = /^[=+\-@]/.test(valor) ? `'${valor}` : valor;
  return `"${seguro.replace(/"/g, '""')}"`;
}

export async function GET(request: Request): Promise<Response> {
  if (!MARCA.recursos.controleDeAcesso || !(await getAdminUser())) return new Response("No autorizado", { status: 403 });

  const filtros = lerFiltrosPago(Object.fromEntries(new URL(request.url).searchParams));
  const pagos = await pagosParaCsv(filtros);
  const linhas = pagos.map((p) =>
    [
      dataHora.format(p.fecha), p.email, p.nome, p.materias.join(" + "), p.plazo, p.debito ? "si" : "no",
      p.moeda, p.valor, p.status, p.provedor, p.pagamentoId ?? "", p.id,
    ].map(celula).join(";"),
  );
  const corpo = `\uFEFF${[CABECALHO.join(";"), ...linhas].join("\r\n")}\r\n`;
  const nome = `pagos-${MARCA.nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}-${new Date().toISOString().slice(0, 10)}.csv`;

  return new Response(corpo, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nome}"`,
      "Cache-Control": "no-store",
    },
  });
}
