import { create } from "zustand";

// Formulários do admin que estão salvando agora, pelo id do <form>. O botão "Guardar" dos painéis fica fora do
// formulário (atributo `form="..."`), então lê daqui se deve mostrar "Guardando…".
interface AdminSalvandoStore {
  salvando: Record<string, boolean>;
  marcar: (formId: string, salvando: boolean) => void;
}

export const useAdminSalvando = create<AdminSalvandoStore>((set) => ({
  salvando: {},
  marcar: (formId, salvando) => set((s) => ({ salvando: { ...s.salvando, [formId]: salvando } })),
}));
