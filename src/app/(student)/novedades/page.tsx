import { getSessionUser } from "@/lib/auth/session";
import { getPaginaNovedades } from "@/lib/db/novedades";
import { NOVEDADES_POR_PAGINA } from "@/lib/novedades";
import { NovedadesLista } from "@/components/student/novedades/NovedadesLista";
import { MARCA } from "@/lib/brand";
import { cascata } from "@/lib/motion";

export const metadata = { title: "Novedades" };

export default async function NovedadesPage() {
  const user = await getSessionUser();
  const { items, total } = await getPaginaNovedades(user?.id ?? null, 0, NOVEDADES_POR_PAGINA).catch(() => ({ items: [], total: 0 }));

  return (
    <div className="mx-auto max-w-2xl py-4">
      <h1 className="entra mb-1 text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Novedades</h1>
      <p className="mb-6 text-sm" style={{ color: "var(--text-muted)" }}>Lo último que agregamos y mejoramos en {MARCA.nome}.</p>
      <div className="entra" style={cascata(1)}>
        <NovedadesLista inicial={items} total={total} />
      </div>
    </div>
  );
}
