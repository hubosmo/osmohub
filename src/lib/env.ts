import { z } from "zod";

const envSchema = z.object({
  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  // Chave secreta (sb_secret_…): só para repassar o IP do aluno ao Supabase Auth (lib/auth/acesso-auth.ts)
  SUPABASE_SECRET_KEY: z.string().min(1).optional(),
  // "1" mostra o botão «Entrar con Google» (provedor ligado no Supabase; ADR 0042)
  NEXT_PUBLIC_LOGIN_GOOGLE: z.enum(["1"]).optional(),
  // CAPTCHA (Cloudflare Turnstile, ADR 0041): as duas juntas, ou nenhuma
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1).optional(),
  TURNSTILE_SECRET_KEY: z.string().min(1).optional(),

  // Resend: e-mail de acesso liberado (ADR 0049). Chave só de envio; sem ela sai o e-mail de senha do Supabase
  RESEND_API_KEY: z.string().min(1).optional(),

  // Prova gratuita e bloqueio de conteúdo (ADR 0050). Sem "1", ninguém é bloqueado
  PRUEBA_GRATIS: z.enum(["1"]).optional(),

  // Mercado Pago (ADR 0051): token da aplicação (de teste ou de produção) e a chave secreta dos avisos
  MERCADOPAGO_ACCESS_TOKEN: z.string().min(1).optional(),
  MERCADOPAGO_WEBHOOK_SECRET: z.string().min(1).optional(),
  // Asaas (Pix em reais, ADR 0051): chave da API ($aact_hmlg_ = sandbox, $aact_prod_ = produção) e o token dos avisos
  ASAAS_API_KEY: z.string().min(1).optional(),
  ASAAS_WEBHOOK_TOKEN: z.string().min(1).optional(),

  // Database
  DATABASE_URL: z.string().min(1),
  DIRECT_URL: z.string().min(1).optional(),

  // Mux (vídeo)
  MUX_TOKEN_ID: z.string().min(1).optional(),
  MUX_TOKEN_SECRET: z.string().min(1).optional(),
  MUX_WEBHOOK_SECRET: z.string().min(1).optional(),

  // Bunny Stream (vídeo): chave da biblioteca e domínio de entrega (ex.: vz-xxxx.b-cdn.net), só no servidor
  BUNNY_STREAM_API_KEY: z.string().min(1).optional(),
  BUNNY_CDN_HOSTNAME: z.string().min(1).optional(),

  // Diagnóstico: "1" escreve o tempo de cada etapa nos logs (lib/perf-log.ts). Sem ela, desligado
  PERF_LOG: z.enum(["1"]).optional(),

  // App
  // Marca publicada por este deploy (lib/brand.ts, ADR 0019). Sem ela: Osmo
  NEXT_PUBLIC_BRAND: z.enum(["osmo", "oxigeno"]).default("osmo"),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
});

export type Env = z.infer<typeof envSchema>;

// Valida no startup — falha rápido com mensagem clara
function validateEnv(): Env {
  // Convert empty strings to undefined so optional() works correctly for unset vars (e.g. MUX_TOKEN_ID=)
  const cleaned = Object.fromEntries(
    Object.entries(process.env).map(([k, v]) => [k, v === "" ? undefined : v])
  );
  const result = envSchema.safeParse(cleaned);
  if (!result.success) {
    console.error("❌ Variáveis de ambiente inválidas:");
    console.error(result.error.flatten().fieldErrors);
    throw new Error("Variáveis de ambiente inválidas. Verifique o .env.local");
  }
  return result.data;
}

// Em produção/build valida sempre; em desenvolvimento é lazy para não bloquear
export const env = process.env.NODE_ENV === "test"
  ? (process.env as unknown as Env)
  : validateEnv();
