import { Layers } from "lucide-react";
import { atualizarDisciplinaContent, uploadCapaDisciplina, uploadCapaVerticalDisciplina, removerCapaDisciplina, removerCapaVerticalDisciplina } from "@/lib/actions/content-structure";
import { CapaUploadSection } from "./CapaUploadSection";
import { AdminSaveForm } from "@/components/admin/AdminSaveForm";
import { AdminSaveButton } from "@/components/admin/AdminSaveButton";
import { ExcluirConteudoButton } from "@/components/admin/ExcluirConteudoButton";
import { MARCA, nomeDoNivel } from "@/lib/brand";
import { MiniEditor } from "@/components/editor/MiniEditor";

type DisciplinaData = {
  id: string;
  nome: string;
  descricao: string | null;
  icone: string | null;
  cor_destaque: string | null;
  capa_url: string | null;
  capa_url_light: string | null;
  capa_vertical_url: string | null;
  capa_vertical_url_light: string | null;
  publicado: boolean;
  areas: { id: string }[];
  curso: { id: string; nome: string };
};

export function DisciplinaPanel({ data }: { data: DisciplinaData }) {
  const saveAction = atualizarDisciplinaContent.bind(null, data.id);

  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: (data.cor_destaque ?? "#6C63FF") + "22" }}>
          {data.icone
            ? <span className="text-xl">{data.icone}</span>
            : <Layers className="h-5 w-5" style={{ color: data.cor_destaque ?? "#6C63FF" }} />}
        </div>
        <div>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {nomeDoNivel("disciplina")} · <span style={{ color: "var(--accent)" }}>{data.curso.nome}</span>
          </p>
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>{data.nome}</h2>
        </div>
        <span className="ml-auto text-xs px-2.5 py-1 rounded-full"
          style={{ backgroundColor: "var(--bg-elevated)", color: "var(--text-muted)", border: "1px solid var(--border)" }}>
          {data.areas.length} {nomeDoNivel("area", { quantidade: data.areas.length, minusculo: true })}
        </span>
      </div>

      <div className="rounded-xl p-5" style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" }}>
        <AdminSaveForm id="form-disc-panel" action={saveAction} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Nombre *</label>
              <input name="nome" required defaultValue={data.nome}
                className="w-full h-9 px-3 rounded-lg text-sm outline-none"
                style={{ backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Ícono</label>
              <input name="icone" defaultValue={data.icone ?? ""} placeholder="🦴"
                className="w-full h-9 px-3 rounded-lg text-sm outline-none"
                style={{ backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {/* Oxígeno: a descrição é a situación problema, com editor de texto logo abaixo */}
            {!MARCA.recursos.situacaoProblema && (
              <div>
                <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Descripción</label>
                <input name="descricao" defaultValue={data.descricao ?? ""}
                  className="w-full h-9 px-3 rounded-lg text-sm outline-none"
                  style={{ backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
              </div>
            )}
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Color (hex)</label>
              <input name="cor_destaque" defaultValue={data.cor_destaque ?? ""} placeholder="#6C63FF"
                className="w-full h-9 px-3 rounded-lg text-sm outline-none"
                style={{ backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
            </div>
          </div>
          {MARCA.recursos.situacaoProblema && (
            <div>
              <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Situación problema</label>
              {/* key: ao trocar de UP no admin, o editor recomeça com o texto da nova */}
              <MiniEditor key={data.id} name="descricao" defaultValue={data.descricao} placeholder="Caso o situación que guía el estudio de esta UP..." minRows={6} />
              <p className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
                Aparece destacada al inicio de la {nomeDoNivel("disciplina")}, antes de las áreas.
              </p>
            </div>
          )}
        </AdminSaveForm>

        <div className="flex items-center justify-between mt-4 pt-4" style={{ borderTop: "1px solid var(--border)" }}>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" name="publicado" form="form-disc-panel"
              defaultChecked={data.publicado} className="w-4 h-4 accent-[var(--accent)]" />
            <span className="text-sm" style={{ color: "var(--text-secondary)" }}>Publicado</span>
          </label>
          <div className="flex gap-2">
            <ExcluirConteudoButton nivel="disciplina" id={data.id} />
            <AdminSaveButton formId="form-disc-panel" />
          </div>
        </div>
      </div>

      <CapaUploadSection entityId={data.id} capaUrlDark={data.capa_url} capaUrlLight={data.capa_url_light} uploadAction={uploadCapaDisciplina} removeAction={removerCapaDisciplina} aspectRatio="1/1" />

      {/* Usada quando o curso mostra as UPs como stories */}
      <CapaUploadSection entityId={data.id} capaUrlDark={data.capa_vertical_url} capaUrlLight={data.capa_vertical_url_light} uploadAction={uploadCapaVerticalDisciplina} removeAction={removerCapaVerticalDisciplina} />
    </div>
  );
}
