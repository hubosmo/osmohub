// Esqueleto das páginas do admin enquanto o servidor consulta (loading.tsx): título, cartões e blocos
export function EsqueletoAdmin({ cartoes = 4, blocos = 3 }: { cartoes?: number; blocos?: number }) {
  const bloco = "animate-pulse rounded-xl";
  const cor = { backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" };
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4" aria-busy="true" aria-label="Cargando">
      <div className="flex flex-col gap-2">
        <div className="h-7 w-40 animate-pulse rounded-md" style={{ backgroundColor: "var(--bg-elevated)" }} />
        <div className="h-4 w-64 max-w-full animate-pulse rounded-md" style={{ backgroundColor: "var(--bg-elevated)" }} />
      </div>
      {cartoes > 0 && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: cartoes }, (_, i) => <div key={i} className={`${bloco} h-28`} style={cor} />)}
        </div>
      )}
      {Array.from({ length: blocos }, (_, i) => <div key={i} className={`${bloco} h-40`} style={cor} />)}
    </div>
  );
}
