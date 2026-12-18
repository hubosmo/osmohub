import { FolderOpen } from "lucide-react";
import { atualizarAreaContent, uploadCapaArea, removerCapaArea } from "@/lib/actions/content-structure";
import { AdminSaveForm } from "@/components/admin/AdminSaveForm";
import { AdminSaveButton } from "@/components/admin/AdminSaveButton";
import { ExcluirConteudoButton } from "@/components/admin/ExcluirConteudoButton";
import { CapaUploadSection } from "@/components/admin/panels/CapaUploadSection";
import { FundoUploadSection } from "@/components/admin/panels/FundoUploadSection";
import { ImportarDeMateria } from "@/components/admin/panels/ImportarDeMateria";
import type { DadosFundo } from "@/lib/fundos";
import { nomeDoNivel } from "@/lib/brand";

type AreaData = DadosFundo & {
  id: string;
  nome: string;
  descricao: string | null;
  capa_url: string | null;
  capa_url_light: string | null;
  cor_destaque: string | null;
  publicado: boolean;
  topicos: { id: string }[];
  disciplina: { id: string; nome: string; curso: { id: string; nome: string } };
};

export function AreaPanel({ data }: { data: AreaData }) {
  const saveAction = atualizarAreaContent.bind(null, data.id);

  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: "var(--bg-elevated)" }}>
          <FolderOpen className="h-5 w-5" style={{ color: "var(--text-muted)" }} />
        </div>
        <div>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {nomeDoNivel("area")} · <span style={{ color: "var(--accent)" }}>{data.disciplina.nome}</span>
          </p>
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>{data.nome}</h2>
        </div>
        <span className="ml-auto text-xs px-2.5 py-1 rounded-full"
          style={{ backgroundColor: "var(--bg-elevated)", color: "var(--text-muted)", border: "1px solid var(--border)" }}>
          {data.topicos.length} {nomeDoNivel("topico", { quantidade: data.topicos.length, minusculo: true })}
        </span>
      </div>

      <div className="rounded-xl p-5" style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" }}>
        <AdminSaveForm key={data.cor_destaque ?? ""} id="form-area-panel" action={saveAction} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Nombre *</label>
              <input name="nome" required defaultValue={data.nome}
                className="w-full h-9 px-3 rounded-lg text-sm outline-none"
                style={{ backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Descripción</label>
              <input name="descricao" defaultValue={data.descricao ?? ""}
                className="w-full h-9 px-3 rounded-lg text-sm outline-none"
                style={{ backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Color (hex)</label>
              <input name="cor_destaque" defaultValue={data.cor_destaque ?? ""} placeholder="#RRGGBB"
                className="w-full h-9 px-3 rounded-lg text-sm outline-none"
                style={{ backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
            </div>
          </div>
        </AdminSaveForm>

        <div className="flex items-center justify-between mt-4 pt-4" style={{ borderTop: "1px solid var(--border)" }}>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" name="publicado" form="form-area-panel"
              defaultChecked={data.publicado} className="w-4 h-4 accent-[var(--accent)]" />
            <span className="text-sm" style={{ color: "var(--text-secondary)" }}>Publicado</span>
          </label>
          <div className="flex gap-2">
            <ExcluirConteudoButton nivel="area" id={data.id} />
            <AdminSaveButton formId="form-area-panel" />
          </div>
        </div>
      </div>

      <CapaUploadSection
        entityId={data.id}
        capaUrlDark={data.capa_url}
        capaUrlLight={data.capa_url_light}
        uploadAction={uploadCapaArea}
        removeAction={removerCapaArea}
        aspectRatio="1/1"
      />

      <ImportarDeMateria areaId={data.id} temFundos={!!(data.fundo_url || data.fundo_url_light || data.fundo_mobile_url || data.fundo_mobile_url_light)} />

      <FundoUploadSection nivel="area" entityId={data.id} urls={data} desfoque={data.fundo_desfoque} />
    </div>
  );
}
