import { createClient } from "@/lib/supabase/server";
import { getMisDatos } from "@/lib/db/mis-datos";
import { MARCA_ID } from "@/lib/brand";

// «Descargar mis datos»: um arquivo JSON só com o que é do usuário da sessão (confirmada no Supabase)
export async function GET() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return new Response("Inicia sesión para descargar tus datos.", { status: 401 });

  const datos = await getMisDatos(data.user.id);
  return new Response(JSON.stringify({ generado: new Date().toISOString(), ...datos }, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="mis-datos-${MARCA_ID}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
