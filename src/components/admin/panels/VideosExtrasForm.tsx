import { Sparkles } from "lucide-react";
import { DuracaoInput } from "@/components/admin/DuracaoInput";
import { AdminSaveForm } from "@/components/admin/AdminSaveForm";
import { AdminSaveButton } from "@/components/admin/AdminSaveButton";
import { MiniEditor } from "@/components/editor/MiniEditor";
import { salvarVideoExtra, removerVideoExtra } from "@/lib/actions/content-video-extra";
import { TIPOS_VIDEO_EXTRA, rotuloDoVideoExtra, type TipoVideoExtra } from "@/lib/video/tipos-extra";

export type VideoExtraAdmin = {
  id: string;
  tipo: string;
  titulo: string;
  descricao: string | null;
  legenda: string | null;
  youtube_url: string | null;
  duracao_seg: number | null;
};

const CAMPO = { backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" } as const;

function FormVideo({ topicoId, extra, tiposLivres }: { topicoId: string; extra?: VideoExtraAdmin; tiposLivres: TipoVideoExtra[] }) {
  const guardar = salvarVideoExtra.bind(null, topicoId);
  const formId = `form-video-extra-${topicoId}-${extra?.tipo ?? "novo"}`;
  return (
    <AdminSaveForm id={formId} action={guardar} successMessage="¡Video guardado!" className="flex flex-col gap-3">
      {extra ? (
        <input type="hidden" name="tipo" value={extra.tipo} />
      ) : (
        <div>
          <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Tipo</label>
          <select name="tipo" defaultValue={tiposLivres[0]} className="w-full h-9 px-3 rounded-lg text-sm outline-none" style={CAMPO}>
            {tiposLivres.map((t) => <option key={t} value={t}>{TIPOS_VIDEO_EXTRA[t]}</option>)}
          </select>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Título</label>
          <input name="titulo" defaultValue={extra?.titulo ?? ""} placeholder="ej. ¿Cómo el cuerpo regula su equilibrio interno?"
            className="w-full h-9 px-3 rounded-lg text-sm outline-none" style={CAMPO} />
        </div>
        <DuracaoInput key={extra?.duracao_seg ?? "vazio"} defaultSecs={extra?.duracao_seg ?? null} />
      </div>
      <div>
        <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>URL del video (YouTube, Vimeo o Bunny)</label>
        <input name="youtube_url" type="url" defaultValue={extra?.youtube_url ?? ""} placeholder="https://iframe.mediadelivery.net/embed/..."
          className="w-full h-9 px-3 rounded-lg text-sm outline-none" style={CAMPO} />
      </div>
      <div>
        <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Introducción (texto antes del video)</label>
        <MiniEditor name="descricao" defaultValue={extra?.descricao} placeholder="Opcional" minRows={3} />
      </div>
      <div>
        <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>Leyenda (texto en el caption bajo el video)</label>
        <MiniEditor name="legenda" defaultValue={extra?.legenda} placeholder="Opcional" minRows={3} />
      </div>
      <div className="flex justify-end">
        <AdminSaveButton formId={formId} label={`${extra ? "Actualizar" : "Agregar"} ${extra ? rotuloDoVideoExtra(extra.tipo).toLowerCase() : "video"}`} />
      </div>
    </AdminSaveForm>
  );
}

// Vídeos complementares do tema (clase animada, refuerzo): aparecem para o aluno como abas ao lado do vídeo principal
export function VideosExtrasForm({ topicoId, extras }: { topicoId: string; extras: VideoExtraAdmin[] }) {
  const usados = new Set(extras.map((e) => e.tipo));
  const tiposLivres = (Object.keys(TIPOS_VIDEO_EXTRA) as TipoVideoExtra[]).filter((t) => !usados.has(t));

  return (
    <div className="mt-5 pt-4 flex flex-col gap-4" style={{ borderTop: "1px solid var(--border)" }}>
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4" style={{ color: "var(--accent)" }} aria-hidden="true" />
        <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Videos complementarios</p>
      </div>
      <p className="text-xs" style={{ color: "var(--text-muted)" }}>
        Clase animada o de refuerzo del mismo tema. El alumno elige entre el video principal y estos, con un selector sobre el video.
      </p>

      {extras.map((extra) => (
        <div key={extra.id} className="p-3 rounded-lg flex flex-col gap-3" style={{ backgroundColor: "var(--bg-elevated)", border: "1px solid var(--border)" }}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{rotuloDoVideoExtra(extra.tipo)}</p>
            <form action={removerVideoExtra.bind(null, topicoId, extra.tipo)}>
              <button type="submit" className="text-xs px-3 py-1.5 rounded-lg" style={{ color: "var(--error)", border: "1px solid var(--error)", backgroundColor: "transparent" }}>
                Quitar
              </button>
            </form>
          </div>
          <FormVideo topicoId={topicoId} extra={extra} tiposLivres={[]} />
        </div>
      ))}

      {tiposLivres.length > 0 && (
        <details className="rounded-lg" style={{ border: "1px dashed var(--border)" }}>
          <summary className="cursor-pointer px-3 py-2 text-xs font-semibold" style={{ color: "var(--accent)" }}>
            Agregar video complementario
          </summary>
          <div className="p-3">
            <FormVideo topicoId={topicoId} tiposLivres={tiposLivres} />
          </div>
        </details>
      )}
    </div>
  );
}
