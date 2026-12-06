// Roda o servidor local com outra marca: `npm run dev:oxigeno`.
// Lê .env.<marca>.local (fora do Git) e passa as variáveis ao `next dev`; as do processo ganham do .env.local,
// então o banco, as chaves e a marca são os da Oxígeno. Porta 3001 e pasta de build própria (.next/<marca>),
// para poder rodar junto com a Osmo (porta 3000) sem um apagar o cache do outro.
import { readFileSync, existsSync } from "node:fs";
import { spawn } from "node:child_process";

const marca = process.argv[2];
const arquivo = `.env.${marca}.local`;
if (!marca || !existsSync(arquivo)) {
  console.error(`Uso: node scripts/dev-marca.mjs <marca>  (precisa do arquivo ${arquivo || ".env.<marca>.local"})`);
  process.exit(1);
}

const vars = {};
for (const linha of readFileSync(arquivo, "utf8").split(/\r?\n/)) {
  const m = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m) vars[m[1]] = m[2].replace(/^"(.*)"$/, "$1");
}

const porta = process.argv[3] ?? "3001";
const filho = spawn("npx", ["next", "dev", "-p", porta], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, ...vars, NEXT_DIST_DIR: `.next/${marca}`, NODE_OPTIONS: "--max-http-header-size=80000" },
});
filho.on("exit", (code) => process.exit(code ?? 0));
