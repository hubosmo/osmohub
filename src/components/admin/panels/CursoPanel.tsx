import { BookOpen } from "lucide-react";
import { atualizarCursoContent, uploadCapaCurso, removerCapaCurso } from "@/lib/actions/content-structure";
import { CapaUploadSection } from "./CapaUploadSection";
import { FundoUploadSection } from "./FundoUploadSection";
import { AdminSaveForm } from "@/components/admin/AdminSaveForm";
import { AdminSaveButton } from "@/components/admin/AdminSaveButton";
import { ExcluirConteudoButton } from "@/components/admin/ExcluirConteudoButton";
import { nomeDoNivel } from "@/lib/brand";

type CursoData = {
  id: string;
  nome: string;
  descricao: string | null;
  icone: string | null;
  cor_destaque: string | null;
  capa_url: string | null;
  capa_url_light: string | null;
  fundo_url: string | null;
  fundo_url_light: string | null;
  fundo_mobile_url: string | null;
  fundo_mobile_url_light: string | null;
  fundo_desfoque: number;
  exibicao_disciplinas: string;
  publicado: boolean;
  disciplinas: { id: string }[];
};

export function CursoPanel({ data }: { data: CursoData }) {
  const saveAction = atualizarCursoContent.bind(null, data.id);

  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: (data.cor_destaque ?? "#00A6FF") + "22" }}>
          {data.icone
            ? <span className="text-xl">{data.icone}</span>
            : <BookOpen className="h-5 w-5" style={{ color: data.cor_destaque ?? "var(--accent)" }} />}
        </div>
        <div>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>{nomeDoNivel("curso")}</p>
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>{data.nome}</h2>
        </div>
        <span className="ml-auto text-xs px-2.5 py-1 rounded-full"
          style={{ backgroundColor: "var(--bg-elevated)", color: "var(--text-muted)", border: "1px solid var(--border)" }}>
          {data.disciplinas.length} {nomeDoNivel("disciplina", { quantidade: data.disciplinas.length, minusculo: true })}
        </span>
      </div>

      <div className="rounded-xl p-5" style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" }}>
        <AdminSaveForm id="form-curso-panel" action={saveAction} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Nombre *</label>
              <input name="nome" required defaultValue={data.nome}
                className="w-full h-9 px-3 rounded-lg text-sm outline-none"
                style={{ backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Ícono</label>
              <input name="icone" defaultValue={data.icone ?? ""} placeholder="🧬"
                className="w-full h-9 px-3 rounded-lg text-sm outline-none"
                style={{ backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Descripción</label>
              <input name="descricao" defaultValue={data.descricao ?? ""}
                className="w-full h-9 px-3 rounded-lg text-sm outline-none"
                style={{ backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Color (hex)</label>
              <input name="cor_destaque" defaultValue={data.cor_destaque ?? ""} placeholder="#00A6FF"
                className="w-full h-9 px-3 rounded-lg text-sm outline-none"
                style={{ backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
            </div>
          </div>
          <div>
            <label htmlFor="curso-exibicao" className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>
              Formato de las {nomeDoNivel("disciplina", { plural: true })}
            </label>
            <select id="curso-exibicao" name="exibicao_disciplinas" defaultValue={data.exibicao_disciplinas}
              className="w-full h-9 px-3 rounded-lg text-sm outline-none cursor-pointer"
              style={{ backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
              <option value="lista">Lista en dos columnas</option>
              <option value="stories">Portadas verticales (stories)</option>
            </select>
          </div>
        </AdminSaveForm>

        <div className="flex items-center justify-between mt-4 pt-4" style={{ borderTop: "1px solid var(--border)" }}>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" name="publicado" form="form-curso-panel"
              defaultChecked={data.publicado} className="w-4 h-4 accent-[var(--accent)]" />
            <span className="text-sm" style={{ color: "var(--text-secondary)" }}>Publicado</span>
          </label>
          <div className="flex gap-2">
            <ExcluirConteudoButton nivel="curso" id={data.id} />
            <AdminSaveButton formId="form-curso-panel" />
          </div>
        </div>
      </div>

      <CapaUploadSection entityId={data.id} capaUrlDark={data.capa_url} capaUrlLight={data.capa_url_light} uploadAction={uploadCapaCurso} removeAction={removerCapaCurso} />

      {/* key: trocar de item no painel reinicia o controle de desfoque */}
      <FundoUploadSection key={data.id} nivel="curso" entityId={data.id} urls={data} desfoque={data.fundo_desfoque} />
    </div>
  );
}
