// Título + conteúdo de uma coluna do painel («Continúa donde lo dejaste», «Tu progreso»); o card ocupa a altura que sobra
export function SecaoDoPainel({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col">
      <h2 className="mb-3 text-base font-semibold" style={{ color: "var(--text-primary)" }}>{titulo}</h2>
      {/* O card de dentro estica até o fim: os dois lados do painel ficam com a mesma altura */}
      <div className="flex min-h-0 flex-1 flex-col [&>*]:flex-1">{children}</div>
    </section>
  );
}
