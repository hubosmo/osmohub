import type { EmailOtpType } from "@supabase/supabase-js";

// Tipos de link aceitos (lista fechada), com o destino e os textos da tela
const ENLACES = {
  email: { destino: "/dashboard", titulo: "Confirma tu cuenta", boton: "Confirmar mi cuenta" },
  signup: { destino: "/dashboard", titulo: "Confirma tu cuenta", boton: "Confirmar mi cuenta" },
  email_change: { destino: "/dashboard", titulo: "Confirma tu nuevo correo", boton: "Confirmar correo" },
  recovery: { destino: "/redefinir-senha", titulo: "Cambia tu contraseña", boton: "Crear nueva contraseña" },
  invite: { destino: "/redefinir-senha", titulo: "Activa tu cuenta", boton: "Activar mi cuenta" }, // convidado ainda não tem senha
} satisfies Partial<Record<EmailOtpType, { destino: string; titulo: string; boton: string }>>;

export function destinoDoEnlace(tipo: string) {
  if (!Object.hasOwn(ENLACES, tipo)) return null;
  const chave = tipo as keyof typeof ENLACES;
  return { tipo: chave, ...ENLACES[chave] };
}
