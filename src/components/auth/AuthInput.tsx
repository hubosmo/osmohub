"use client";

import { useState, type ComponentType } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useIsMobile } from "@/hooks/useIsMobile";

interface AuthInputProps {
  id: string;
  label: string;
  type?: "text" | "email" | "password";
  placeholder?: string;
  autoComplete?: string;
  value: string;
  onChange: (value: string) => void;
  icon: ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>;
}

export function AuthInput({
  id,
  label,
  type = "text",
  placeholder,
  autoComplete,
  value,
  onChange,
  icon: Icon,
}: AuthInputProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [showPassword, setShowPassword] = useState(false);
  const isMobile = useIsMobile();

  const isPassword = type === "password";
  // Pontos maiores só no computador, onde o navegador desenha a bolinha pequena demais. No celular o próprio
  // sistema já desenha pontos grandes: com a fonte maior eles ficavam bem maiores que as letras do e-mail
  const pontosGrandes = isPassword && !showPassword && !isMobile;
  const inputType  = isPassword && !showPassword ? "password" : isPassword ? "text" : type;
  // Cores das telas de login: tokens --auth-* em globals.css (por marca e tema)
  const inputBg    = "var(--auth-campo)";
  const textColor  = "var(--auth-campo-texto)";
  const borderDefault = "var(--auth-campo-borda)";

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs font-semibold uppercase tracking-wider"
        style={{ color: "var(--auth-rotulo)" }}
      >
        {label}
      </label>
      <div className="relative">
        <Icon
          size={16}
          className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: "var(--auth-icone)" }}
        />
        <input
          id={id}
          type={inputType}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full rounded-lg pl-10 py-3 outline-none transition-colors${isPassword ? " auth-password-input" : ""}`}
          style={{
            paddingRight: isPassword ? "2.75rem" : "1.25rem",
            backgroundColor: inputBg,
            border: `1.5px solid ${borderDefault}`,
            color: textColor,
            colorScheme: isDark ? "dark" : "light",
            // Lido pelo CSS do autofill (globals.css): cobre o fundo azul-claro que o Chrome aplica ao sugerir/preencher
            ...({ "--auth-input-bg": inputBg } as React.CSSProperties),
            // Senha oculta no computador: fonte maior só para os pontos ficarem visíveis; a altura do campo não muda (lineHeight fixo)
            fontSize: pontosGrandes ? "1.25rem" : "0.875rem",
            letterSpacing: pontosGrandes ? "0.1em" : undefined,
            lineHeight: "1.25rem",
            // Altura fixa (linha 1.25rem + padding 2×0.75rem + borda 2×1.5px): a fonte maior dos pontos não pode crescer o campo
            height: "calc(2.75rem + 3px)",
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = "var(--accent)";
            e.currentTarget.style.boxShadow = "0 0 0 3px var(--accent-subtle)";
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = borderDefault;
            e.currentTarget.style.boxShadow = "";
          }}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-0.5 transition-opacity hover:opacity-70"
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            style={{ color: "var(--auth-icone)" }}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
    </div>
  );
}
