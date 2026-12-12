"use client";

import { useRef, useState, useTransition } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { COMPRESSAO_FUNDO, comprimirImagem } from "@/lib/comprimir-imagem";
import { removerFundo, salvarDesfoqueFundo, uploadFundo } from "@/lib/actions/content-fundos";
import { DESFOQUE_MAXIMO_PX, FUNDOS, type NivelFundo, type VarianteFundo } from "@/lib/fundos";
import { nomeDoNivel } from "@/lib/brand";

type Urls = Record<(typeof FUNDOS)[VarianteFundo]["campo"], string | null>;

// Largura da miniatura e largura de tela típica de cada aparelho: o desfoque da prévia é reduzido na mesma proporção
const CAIXAS: { variante: VarianteFundo; rotulo: string; largura: number; proporcao: string; tela: number }[] = [
  { variante: "pc_escuro", rotulo: "Computadora · oscuro", largura: 176, proporcao: "16/9", tela: 1440 },
  { variante: "pc_claro", rotulo: "Computadora · claro", largura: 176, proporcao: "16/9", tela: 1440 },
  { variante: "mobile_escuro", rotulo: "Móvil · oscuro", largura: 90, proporcao: "9/16", tela: 390 },
  { variante: "mobile_claro", rotulo: "Móvil · claro", largura: 90, proporcao: "9/16", tela: 390 },
];

function FundoSlot({ nivel, entityId, variante, rotulo, largura, proporcao, url, desfoquePx }: {
  nivel: NivelFundo; entityId: string; variante: VarianteFundo; rotulo: string; largura: number; proporcao: string; url: string | null; desfoquePx: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [enviando, startEnviar] = useTransition();

  function enviar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    startEnviar(async () => {
      try {
        const { arquivo } = await comprimirImagem(file, COMPRESSAO_FUNDO);
        const formData = new FormData();
        formData.append("fundo", arquivo, arquivo.name);
        await uploadFundo(nivel, entityId, variante, formData);
        toast.success("Fondo guardado");
      } catch {
        toast.error("No se pudo subir la imagen");
      }
    });
  }

  function quitar() {
    startEnviar(async () => {
      try {
        await removerFundo(nivel, entityId, variante);
        toast.success("Fondo quitado");
      } catch {
        toast.error("No se pudo quitar la imagen");
      }
    });
  }

  return (
    <div className="flex flex-col gap-1.5" style={{ width: largura }}>
      <p className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>{rotulo}</p>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={enviando}
        className="relative overflow-hidden rounded-lg cursor-pointer disabled:cursor-wait"
        style={{ aspectRatio: proporcao, backgroundColor: "var(--bg-elevated)", border: "1px dashed var(--border)" }}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- imagem externa (Supabase Storage) com proporção definida pelo contêiner
          <img src={url} alt={rotulo} className="w-full h-full object-cover" style={desfoquePx ? { filter: `blur(${desfoquePx}px)` } : undefined} />
        ) : (
          <span className="flex h-full w-full flex-col items-center justify-center gap-1 text-[10px]" style={{ color: "var(--text-muted)" }}>
            <ImagePlus className="h-5 w-5" /> Subir imagen
          </span>
        )}
        {enviando && (
          <span className="absolute inset-0 flex items-center justify-center text-[11px] font-medium" style={{ backgroundColor: "var(--bg-surface)", color: "var(--text-primary)" }}>
            Guardando…
          </span>
        )}
      </button>
      {url && !enviando && (
        <button type="button" onClick={quitar} className="flex items-center gap-1 text-[11px] cursor-pointer w-fit" style={{ color: "var(--error)" }}>
          <Trash2 className="h-3 w-3" /> Quitar
        </button>
      )}
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={enviar} />
    </div>
  );
}

export function FundoUploadSection({ nivel, entityId, urls, desfoque }: { nivel: NivelFundo; entityId: string; urls: Urls; desfoque: number }) {
  const [valor, setValor] = useState(desfoque);
  const [salvo, setSalvo] = useState(desfoque);
  const [salvando, startSalvar] = useTransition();

  function salvar() {
    startSalvar(async () => {
      try {
        await salvarDesfoqueFundo(nivel, entityId, valor);
        setSalvo(valor);
        toast.success("Desenfoque guardado");
      } catch {
        toast.error("No se pudo guardar el desenfoque");
      }
    });
  }

  return (
    <div className="rounded-xl p-5 mt-4" style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" }}>
      <p className="text-xs font-medium mb-1" style={{ color: "var(--text-muted)" }}>
        Fondo de {nomeDoNivel(nivel, { minusculo: true })}
      </p>
      <p className="text-[11px] mb-4" style={{ color: "var(--text-muted)" }}>
        Computadora: 1920×1080 px. Móvil: 1080×1920 px. Sin imagen para móvil se usa la de computadora; {nivel === "area"
          ? `un tema sin imagen usa el fondo de la ${nomeDoNivel("curso", { minusculo: true })}.`
          : "un tema sin imagen queda sin fondo."}
      </p>

      <div className="flex flex-wrap gap-4 items-start">
        {CAIXAS.map((c) => (
          <FundoSlot
            key={c.variante}
            nivel={nivel}
            entityId={entityId}
            variante={c.variante}
            rotulo={c.rotulo}
            largura={c.largura}
            proporcao={c.proporcao}
            url={urls[FUNDOS[c.variante].campo]}
            desfoquePx={(valor * c.largura) / c.tela}
          />
        ))}
      </div>

      <div className="flex items-center gap-3 mt-5 pt-4" style={{ borderTop: "1px solid var(--border)" }}>
        <label htmlFor="fundo-desfoque" className="text-xs shrink-0" style={{ color: "var(--text-secondary)" }}>Desenfoque</label>
        <input
          id="fundo-desfoque"
          type="range"
          min={0}
          max={DESFOQUE_MAXIMO_PX}
          value={valor}
          onChange={(e) => setValor(Number(e.target.value))}
          className="flex-1 accent-[var(--accent)] cursor-pointer"
        />
        <span className="text-xs tabular-nums w-16 text-right" style={{ color: "var(--text-muted)" }}>
          {valor === 0 ? "Sin" : `${valor} px`}
        </span>
        <LoadingButton onClick={salvar} loading={salvando} loadingText="Guardando…" disabled={valor === salvo} className="w-auto px-4 py-1.5 text-xs">
          Guardar
        </LoadingButton>
      </div>
    </div>
  );
}
