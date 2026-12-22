"use client";

import { LoadingButton } from "@/components/ui/LoadingButton";
import { useAdminSalvando } from "@/stores/admin-salvando";

// Botão "Guardar" de um AdminSaveForm que fica fora dele (ligado pelo id do formulário).
// Enquanto o formulário salva, mostra "Guardando…" com o indicador e fica desabilitado.
export function AdminSaveButton({ formId, label = "Guardar" }: { formId: string; label?: string }) {
  const salvando = useAdminSalvando((s) => s.salvando[formId] ?? false);
  return (
    <LoadingButton
      type="submit"
      form={formId}
      loading={salvando}
      loadingText="Guardando…"
      className="w-auto px-5 py-2 text-sm font-medium"
    >
      {label}
    </LoadingButton>
  );
}
