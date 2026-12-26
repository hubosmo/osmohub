"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { FotoForm } from "@/components/student/cuenta/FotoForm";
import { NombreForm } from "@/components/student/cuenta/NombreForm";

interface Props {
  nombre: string;
  correo: string;
  foto: string | null;
  tieneFotoPropia: boolean;
}

// Quem é o aluno: foto, nome e e-mail. O nome vira campo só quando pede para editar.
export function PerfilCabecalho({ nombre, correo, foto, tieneFotoPropia }: Props) {
  const [editando, setEditando] = useState(false);
  return (
    <div className="flex items-start gap-4">
      <FotoForm nombre={nombre} foto={foto} tieneFotoPropia={tieneFotoPropia} />
      <div className="min-w-0 flex-1 pt-1">
        {editando ? (
          <NombreForm nombreActual={nombre} onCerrar={() => setEditando(false)} />
        ) : (
          <>
            <div className="flex items-center gap-2">
              <p className="min-w-0 truncate text-lg font-bold" style={{ color: "var(--text-primary)" }}>{nombre}</p>
              <button type="button" onClick={() => setEditando(true)} aria-label="Editar nombre" className="shrink-0 cursor-pointer rounded-md p-1.5 transition-colors hover:bg-[var(--bg-elevated)]" style={{ color: "var(--text-secondary)" }}>
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="truncate text-sm" style={{ color: "var(--text-secondary)" }}>{correo}</p>
          </>
        )}
      </div>
    </div>
  );
}
