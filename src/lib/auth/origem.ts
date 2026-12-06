import { headers } from "next/headers";
import { env } from "@/lib/env";

// Endereço do site para os links dos e-mails de autenticação (confirmação, redefinição de senha):
// a URL configurada ou, sem ela, a origem da própria requisição (nunca localhost em produção).
export async function origemDoSite(): Promise<string> {
  return env.NEXT_PUBLIC_APP_URL ?? (await headers()).get("origin") ?? "http://localhost:3000";
}
