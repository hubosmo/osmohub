// Nome e foto de quem está logado, lidos do `user_metadata` do token (ADR 0045). Só para exibir: o próprio
// usuário pode alterar o metadata, então nada aqui serve para permissão.
type ComPerfil = { email?: string; user_metadata?: Record<string, unknown> } | null | undefined;

const texto = (valor: unknown) => (typeof valor === "string" && valor.trim() ? valor.trim() : null);

// `nombre` é o que o aluno escolheu em «Mi cuenta». Fica num campo próprio porque o Google reescreve
// `full_name` a cada login.
export function nombreDelUsuario(user: ComPerfil): string {
  const meta = user?.user_metadata;
  return texto(meta?.nombre) ?? texto(meta?.full_name) ?? user?.email?.split("@")[0] ?? "Estudiante";
}

// Foto enviada em «Mi cuenta» (`foto`, no nosso Storage). Só endereço da pasta de avatares: o metadata é editável.
export function fotoPropia(user: ComPerfil): string | null {
  const url = texto(user?.user_metadata?.foto);
  const pasta = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/capas/avatares/`;
  return url?.startsWith(pasta) ? url : null;
}

// A foto própria vale mais que a do Google; sem nenhuma, ficam as iniciais
export function fotoDelUsuario(user: ComPerfil): string | null {
  const propia = fotoPropia(user);
  if (propia) return propia;
  const url = texto(user?.user_metadata?.avatar_url) ?? texto(user?.user_metadata?.picture);
  return url?.startsWith("https://lh3.googleusercontent.com/") ? url : null;
}

export function inicialesDe(nombre: string): string {
  return nombre.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}
