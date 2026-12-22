// Pílula de filtro (liga/desliga): usada nos filtros de «Cuestionarios» e «Videos»
export function Pildora({ activa, onClick, children }: { activa: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className="canto-pilula shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors"
      style={{
        borderColor: activa ? "var(--accent)" : "var(--border)",
        backgroundColor: activa ? "var(--accent)" : "var(--bg-elevated)",
        color: activa ? "white" : "var(--text-secondary)",
      }}
    >
      {children}
    </button>
  );
}
