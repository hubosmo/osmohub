"use client";

import { useRef, useState, useTransition } from "react";
import { ImagePlus, X, Moon, Sun, Trash2 } from "lucide-react";
import { COMPRESSAO_CAPA, comprimirImagem } from "@/lib/comprimir-imagem";

type Variant = "dark" | "light";

type Props = {
  entityId: string;
  capaUrlDark: string | null;
  capaUrlLight: string | null;
  uploadAction: (id: string, formData: FormData) => Promise<void>;
  removeAction?: (id: string, variant: Variant) => Promise<void>;
  aspectRatio?: string;
};

export function CapaUploadSection({ entityId, capaUrlDark, capaUrlLight, uploadAction, removeAction, aspectRatio = "9/16" }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<Variant>("dark");
  const [pendingDark, setPendingDark] = useState<string | null>(null);
  const [pendingLight, setPendingLight] = useState<string | null>(null);
  const [uploadedDark, setUploadedDark] = useState<string | null>(null);
  const [uploadedLight, setUploadedLight] = useState<string | null>(null);
  const [compressedFile, setCompressedFile] = useState<File | null>(null);
  const [isPending, startTransition] = useTransition();
  // Variantes cuja portada foi removida nesta sessão (a prop ainda traz a URL antiga até a página atualizar)
  const [removidas, setRemovidas] = useState<Variant[]>([]);

  const currentPending = activeTab === "dark" ? pendingDark : pendingLight;
  const currentUploaded = activeTab === "dark" ? uploadedDark : uploadedLight;
  const currentSaved = activeTab === "dark" ? capaUrlDark : capaUrlLight;
  const displaySrc = currentPending ?? currentUploaded ?? (removidas.includes(activeTab) ? null : currentSaved);
  const currentPreview = currentPending;

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    // Compressão compartilhada (WebP, orientação da foto, fundo transparente, mantém o original se já for menor)
    const { arquivo: compressed } = await comprimirImagem(file, COMPRESSAO_CAPA);
    const previewUrl = URL.createObjectURL(compressed);
    setCompressedFile(compressed);
    if (activeTab === "dark") setPendingDark(previewUrl);
    else setPendingLight(previewUrl);
  }

  function handleClear() {
    setCompressedFile(null);
    if (activeTab === "dark") setPendingDark(null);
    else setPendingLight(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleRemove() {
    if (!removeAction || !window.confirm("¿Quitar esta portada? Se eliminará la imagen.")) return;
    const variant = activeTab;
    startTransition(async () => {
      await removeAction(entityId, variant);
      setRemovidas((r) => [...r.filter((x) => x !== variant), variant]);
      if (variant === "dark") setUploadedDark(null);
      else setUploadedLight(null);
    });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!compressedFile) return;
    const pendingUrl = activeTab === "dark" ? pendingDark : pendingLight;
    const formData = new FormData();
    formData.append("capa", compressedFile, compressedFile.name);
    formData.append("variant", activeTab);
    startTransition(async () => {
      await uploadAction(entityId, formData);
      setCompressedFile(null);
      setRemovidas((r) => r.filter((x) => x !== activeTab));
      if (activeTab === "dark") {
        setUploadedDark(pendingUrl);
        setPendingDark(null);
      } else {
        setUploadedLight(pendingUrl);
        setPendingLight(null);
      }
      if (inputRef.current) inputRef.current.value = "";
    });
  }

  return (
    <div className="rounded-xl p-5 mt-4" style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" }}>
      <p className="text-xs font-medium mb-3" style={{ color: "var(--text-muted)" }}>
        Portada {aspectRatio === "1/1" ? "(formato cuadrado 1:1)" : "(formato Stories 9:16)"}
      </p>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 p-1 rounded-lg w-fit" style={{ backgroundColor: "var(--bg-elevated)" }}>
        {(["dark", "light"] as Variant[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setActiveTab(tab);
              setCompressedFile(null);
              if (activeTab !== tab) {
                if (activeTab === "dark") setPendingDark(null);
                else setPendingLight(null);
              }
              if (inputRef.current) inputRef.current.value = "";
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all"
            style={
              activeTab === tab
                ? { backgroundColor: "var(--bg-surface)", color: "var(--text-primary)", boxShadow: "0 1px 3px rgba(0,0,0,0.15)" }
                : { color: "var(--text-muted)" }
            }
          >
            {tab === "dark" ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
            {tab === "dark" ? "Tema oscuro" : "Tema claro"}
            {((tab === "dark" && capaUrlDark) || (tab === "light" && capaUrlLight)) && !removidas.includes(tab) && (
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
            )}
          </button>
        ))}
      </div>

      <div className="flex gap-4 items-start">
        {/* Preview 9:16 */}
        <div
          className="relative shrink-0 rounded-xl overflow-hidden cursor-pointer"
          style={{
            width: aspectRatio === "1/1" ? 120 : 90,
            aspectRatio,
            backgroundColor: "var(--bg-elevated)",
            border: "1px dashed var(--border)",
          }}
          onClick={() => inputRef.current?.click()}
        >
          {displaySrc ? (
            // eslint-disable-next-line @next/next/no-img-element -- capa externa (Supabase Storage) com proporção definida pelo contêiner
            <img src={displaySrc} alt="Portada" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-1">
              <ImagePlus className="h-5 w-5" style={{ color: "var(--text-muted)" }} />
              <span className="text-[10px] text-center px-1" style={{ color: "var(--text-muted)" }}>
                Subir imagen
              </span>
            </div>
          )}
        </div>

        {/* Form + actions */}
        <div className="flex flex-col gap-2 flex-1">
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Haz clic en la imagen para seleccionar (JPG, PNG, WebP).
          </p>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Se comprimirá automáticamente.{" "}
            {aspectRatio === "1/1"
              ? "Proporción recomendada: 1×1 (ej. 1080×1080 px)."
              : "Proporción recomendada: 9×16 (ej. 1080×1920 px)."}
          </p>

          <form onSubmit={handleSubmit} className="flex gap-2 mt-1">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
            {currentPreview && (
              <button
                type="button"
                onClick={handleClear}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs"
                style={{ backgroundColor: "var(--bg-elevated)", color: "var(--text-muted)", border: "1px solid var(--border)" }}
              >
                <X className="h-3 w-3" /> Cancelar
              </button>
            )}
            <button
              type="submit"
              disabled={!currentPreview || isPending}
              className="px-4 py-1.5 rounded-lg text-xs font-medium text-white disabled:opacity-40"
              style={{ backgroundColor: currentPreview ? "var(--accent)" : "var(--bg-elevated)" }}
            >
              {isPending ? "Subiendo…" : "Guardar portada"}
            </button>
            {removeAction && displaySrc && !currentPreview && (
              <button
                type="button"
                onClick={handleRemove}
                disabled={isPending}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs disabled:opacity-40"
                style={{ color: "var(--error)", border: "1px solid var(--border)" }}
              >
                <Trash2 className="h-3 w-3" /> Quitar imagen
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
