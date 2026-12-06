"use server";

import { origemDoSite } from "@/lib/auth/origem";
import { createClient } from "@/lib/supabase/server";
import { sincronizarUsuario } from "@/lib/db/users";

interface SignUpResult {
  error?: string;
}

export async function signUpAction(
  name: string,
  email: string,
  password: string
): Promise<SignUpResult> {
  const supabase = await createClient();
  const origem = await origemDoSite();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name },
      emailRedirectTo: `${origem}/auth/callback`,
    },
  });

  if (error) {
    if (error.message.includes("already registered") || error.message.includes("already exists")) {
      return { error: "Ya existe una cuenta con este correo. Intenta iniciar sesión." };
    }
    if (error.message.includes("Password should be")) {
      return { error: "La contraseña debe tener al menos 6 caracteres." };
    }
    return { error: "Ocurrió un error al crear la cuenta. Intenta nuevamente." };
  }

  // Se falhar, a linha em users é criada no primeiro login
  if (data.user) {
    await sincronizarUsuario({
      id: data.user.id,
      email: data.user.email!,
      nome: name.trim() || email.split("@")[0],
    });
  }

  return {};
}

// Reenvia o e-mail de confirmação do cadastro (tela "Revisa tu correo")
export async function reenviarConfirmacaoAction(email: string): Promise<SignUpResult> {
  const limpo = email.trim().toLowerCase();
  if (!limpo) return { error: "No encontramos el correo. Vuelve al registro." };
  const supabase = await createClient();
  const origem = await origemDoSite();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: limpo,
    options: { emailRedirectTo: `${origem}/auth/callback` },
  });
  if (error) {
    if (error.status === 429 || /rate limit|security purposes/i.test(error.message)) {
      return { error: "Ya reenviamos el correo hace poco. Espera un minuto e intenta de nuevo." };
    }
    console.error("[reenviarConfirmacaoAction]", error.message);
    return { error: "No pudimos reenviar el correo. Intenta nuevamente en unos minutos." };
  }
  return {};
}
