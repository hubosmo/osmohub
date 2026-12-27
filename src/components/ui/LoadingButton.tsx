import type { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary";

interface LoadingButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingText?: string;
  variant?: Variant;
}

const VARIANT: Record<Variant, string> = {
  primary: "bg-[var(--accent)] text-white enabled:hover:brightness-110",
  secondary: "border border-[var(--border)] text-[var(--text-secondary)] enabled:hover:opacity-80",
};

export function LoadingButton({
  loading = false,
  loadingText,
  variant = "primary",
  disabled,
  className,
  children,
  type = "button",
  ...rest
}: LoadingButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={cn(
        "btn-capa inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold transition-all",
        "enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60",
        VARIANT[variant],
        // Carregando não é desativado: o botão não desbota
        loading && "disabled:opacity-100",
        className,
      )}
      {...rest}
    >
      {/* O conteúdo normal continua ocupando o lugar (invisível) e o de carregamento fica por cima, na mesma célula:
          o botão não muda de largura nem quebra linha quando o texto de espera é mais comprido */}
      <span className="grid min-w-0 max-w-full grid-cols-[minmax(0,1fr)] place-items-center">
        <span className={cn("col-start-1 row-start-1 inline-flex items-center justify-center gap-2", loading && "invisible")}>{children}</span>
        {loading && (
          <span className="col-start-1 row-start-1 inline-flex min-w-0 max-w-full items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
            <span className="truncate">{loadingText ?? children}</span>
          </span>
        )}
      </span>
    </button>
  );
}
