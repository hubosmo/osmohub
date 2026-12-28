// Garante que toda server action em src/lib/actions/ começa com `await requireAdmin()`,
// exceto os arquivos de actions públicas listados abaixo (login/logout, busca, último tópico do próprio aluno).
// Arquivo novo em lib/actions/ é tratado como admin por padrão: se for público, adicioná-lo à lista com justificativa no PR.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

const ACTIONS_DIR = join(process.cwd(), "src", "lib", "actions");
const PUBLIC_ACTION_FILES = new Set([
  "auth.ts", // logout: só encerra a própria sessão
  "search.ts", // busca de tópicos publicados
  "content-ultimo-topico.ts", // grava o último tópico do usuário da sessão
  "quiz-tentativas.ts", // grava a tentativa de quiz do usuário da sessão; a pontuação é calculada no servidor
  "conquistas.ts", // confere e marca como vistas as conquistas do usuário da sessão
  "progresso.ts", // marca o artigo lido e o vídeo assistido para o usuário da sessão
  "novedades.ts", // grava quando o aluno da sessão abriu o sino de novedades
  "cuenta.ts", // nome para mostrar do usuário da sessão
  "cuenta-foto.ts", // foto de perfil do usuário da sessão (confere tipo e tamanho)
  "calendario.ts", // datas do calendário do usuário da sessão
  "cuenta-excluir.ts", // o usuário apaga a própria conta (exige a senha atual ou a palavra de confirmação)
  "cuenta-contrasena.ts", // troca de senha do usuário da sessão (exige a senha atual)
  "pastas.ts", // Mi Plan: pastas do aluno; toda action usa o usuário da sessão e a camada de dados filtra pelo dono
  "pagos.ts", // o aluno da sessão inicia o próprio pagamento; preço e matérias conferidos no servidor
  "pagos-pix.ts", // o aluno da sessão gera o próprio Pix e consulta só os próprios pagamentos; valor calculado no servidor
  "suscripciones.ts", // o aluno da sessão assina ou cancela o próprio débito automático; preço conferido no servidor
  "prueba.ts", // conta o tempo de uso da prova gratuita do usuário da sessão
  "pdf.ts", // entrega o conteúdo de um tema publicado ao aluno logado para montar o PDF; só lê, e exige sessão
]);

function isRequireAdminCall(stmt) {
  if (!stmt || !ts.isExpressionStatement(stmt)) return false;
  const e = stmt.expression;
  return (
    ts.isAwaitExpression(e) &&
    ts.isCallExpression(e.expression) &&
    ts.isIdentifier(e.expression.expression) &&
    e.expression.expression.text === "requireAdmin"
  );
}

const problems = [];
let guarded = 0;

for (const name of readdirSync(ACTIONS_DIR).filter((f) => f.endsWith(".ts"))) {
  if (PUBLIC_ACTION_FILES.has(name)) continue;
  const file = join(ACTIONS_DIR, name);
  const sf = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);

  for (const stmt of sf.statements) {
    const isExported = ts.canHaveModifiers(stmt) && ts.getModifiers(stmt)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    if (!isExported) continue;
    const line = sf.getLineAndCharacterOfPosition(stmt.getStart()).line + 1;

    if (ts.isTypeAliasDeclaration(stmt) || ts.isInterfaceDeclaration(stmt)) continue;
    if (!ts.isFunctionDeclaration(stmt) || !stmt.body) {
      problems.push(`${name}:${line} export que não é "export async function": converter para function declaration`);
    } else if (!isRequireAdminCall(stmt.body.statements[0])) {
      problems.push(`${name}:${line} ${stmt.name?.text ?? "(anônima)"} não começa com "await requireAdmin();"`);
    } else {
      guarded++;
    }
  }
}

if (problems.length) {
  console.error("Server actions sem proteção de admin:\n" + problems.map((p) => "  - " + p).join("\n"));
  process.exit(1);
}
console.log(`Autorização OK. ${guarded} actions de admin protegidas.`);
