"use client";

interface Props {
  visible: boolean;
  pendiente: boolean;
  deshabilitado?: boolean;
  title: string;
  onClick: () => void;
  className?: string;
  // Textos quando ligado e desligado
  rotulos?: [string, string];
}

// Botão «Visible / Oculto» do admin (tema, seções, questionários e modelos 3D)
export function PildoraVisibilidad({ visible, pendiente, deshabilitado = false, title, onClick, className = "", rotulos = ["Visible", "Oculto"] }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={deshabilitado || pendiente}
      title={title}
      aria-pressed={visible}
      className={`flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full transition-all ${className}`}
      style={{
        opacity: deshabilitado ? 0.4 : 1,
        cursor: deshabilitado ? "not-allowed" : "pointer",
        backgroundColor: visible
          ? "color-mix(in srgb, var(--success) 15%, var(--bg-elevated))"
          : "var(--bg-elevated)",
        color: visible ? "var(--success)" : "var(--text-muted)",
        border: `1px solid ${visible ? "color-mix(in srgb, var(--success) 33%, transparent)" : "var(--border)"}`,
      }}
    >
      {/* Dot indicator */}
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: visible ? "var(--success)" : "var(--text-muted)" }}
      />
      {pendiente ? "..." : rotulos[visible ? 0 : 1]}
    </button>
  );
}
