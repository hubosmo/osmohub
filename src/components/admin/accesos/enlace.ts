import type { FiltroAcceso } from "@/lib/db/accesos-lista";

// Endereço com filtro e busca; sem os padrões para ficar limpo. Mudar filtro ou busca volta para a primeira página
export function enlaceAccesos(filtro: FiltroAcceso, busca: string, mostrar?: number): string {
  const q = new URLSearchParams();
  if (filtro !== "todos") q.set("filtro", filtro);
  if (busca.trim()) q.set("q", busca.trim());
  if (mostrar) q.set("mostrar", String(mostrar));
  const texto = q.toString();
  return texto ? `/admin/accesos?${texto}` : "/admin/accesos";
}
