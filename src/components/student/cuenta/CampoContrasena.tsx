"use client";

import { useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";

interface Props {
  id: string;
  rotulo: string;
  autoComplete: "current-password" | "new-password";
  valor: string;
  onChange: (valor: string) => void;
  onBlur?: () => void;
  children?: ReactNode; // aviso embaixo do campo
}

// Campo de senha com o olho de mostrar e ocultar
export function CampoContrasena({ id, rotulo, autoComplete, valor, onChange, onBlur, children }: Props) {
  const [visivel, setVisivel] = useState(false);
  const Icone = visivel ? EyeOff : Eye;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>{rotulo}</label>
      <div className="relative">
        <input id={id} type={visivel ? "text" : "password"} autoComplete={autoComplete} autoCapitalize="none" spellCheck={false} value={valor} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} className="w-full rounded-lg border py-2 pl-3 pr-10 text-sm" style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)" }} />
        {/* preventDefault: tocar no olho não tira o cursor do campo (nem dispara a conferência) */}
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setVisivel((v) => !v)} aria-label={visivel ? "Ocultar contraseña" : "Mostrar contraseña"} aria-pressed={visivel} className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center" style={{ color: "var(--text-muted)" }}>
          <Icone className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {children}
    </div>
  );
}
