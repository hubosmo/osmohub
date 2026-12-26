"use client";

import { useTransition } from "react";
import { Loader2, LogOut } from "lucide-react";
import { ConteudoDaLinha, COR_LINHA, LINHA } from "@/components/student/cuenta/Linha";
import { logoutAction } from "@/lib/actions/auth";

export function CerrarSesion() {
  const [saliendo, startTransition] = useTransition();
  return (
    <button type="button" disabled={saliendo} aria-busy={saliendo} onClick={() => startTransition(() => logoutAction())} className={LINHA} style={COR_LINHA}>
      <ConteudoDaLinha icone={LogOut} fim={saliendo ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <span />}>
        {saliendo ? "Saliendo…" : "Cerrar sesión"}
      </ConteudoDaLinha>
    </button>
  );
}
