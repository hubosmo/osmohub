import type { NextConfig } from "next";

const emDesenvolvimento = process.env.NODE_ENV === "development";

// Content-Security-Policy que bloqueia (ADR 0035). Origem nova (player, pagamento, analytics) precisa entrar aqui,
// senão o navegador recusa. Para investigar sem quebrar, trocar a chave para `Content-Security-Policy-Report-Only`.
// O que cada origem libera: Supabase (Storage, login), Bunny/YouTube/Vimeo (vídeo e capas) e www.gstatic.com
// (descompactadores Draco/KTX2 que o <model-viewer> baixa para modelos 3D comprimidos) e challenges.cloudflare.com
// (CAPTCHA Turnstile nas telas de conta, ADR 0041).
const politicaDeConteudo = [
  "default-src 'self'",
  // 'wasm-unsafe-eval': decodificador Meshopt do <model-viewer>; 'unsafe-eval' só no dev (React)
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://www.gstatic.com https://challenges.cloudflare.com${emDesenvolvimento ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co https://*.b-cdn.net https://img.youtube.com https://i.ytimg.com https://i.vimeocdn.com https://lh3.googleusercontent.com",
  "font-src 'self' data:",
  "media-src 'self' blob: https://*.supabase.co https://*.b-cdn.net",
  "connect-src 'self' data: blob: https://*.supabase.co wss://*.supabase.co https://www.gstatic.com",
  "worker-src 'self' blob:",
  "frame-src https://challenges.cloudflare.com https://iframe.mediadelivery.net https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

// Cabeçalhos de segurança de todas as páginas (docs/seguranca.md, risco R4)
const cabecalhosDeSeguranca = [
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: politicaDeConteudo },
];

const nextConfig: NextConfig = {
  // `npm run dev:oxigeno` usa uma pasta de build própria para rodar junto com a Osmo (scripts/dev-marca.mjs)
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  async headers() {
    return [{ source: "/:path*", headers: cabecalhosDeSeguranca }];
  },
  // Em desenvolvimento o Next escreve no terminal cada server action com os argumentos, o que inclui a senha do
  // `loginAction`. Desligado para a senha nunca ir parar em log.
  logging: { serverFunctions: false },
  experimental: {
    serverActions: {
      // `localhost` só vale fora de produção (docs/seguranca.md, R7)
      allowedOrigins: emDesenvolvimento ? ["localhost:3000", "localhost:3001"] : [],
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
