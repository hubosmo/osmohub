// «hace 5 min», «hace 3 h», «hace 2 días»; passada uma semana, a data
export function hace(iso: string, agora: number = Date.now()): string {
  const seg = Math.max(0, Math.round((agora - new Date(iso).getTime()) / 1000));
  if (seg < 60) return "hace un momento";
  const min = Math.floor(seg / 60);
  if (min < 60) return `hace ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `hace ${d} día${d !== 1 ? "s" : ""}`;
  return `el ${new Date(iso).toLocaleDateString("es-419", { day: "numeric", month: "short" })}`;
}
