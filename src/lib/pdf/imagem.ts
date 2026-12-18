// Fundo das páginas do PDF. O react-pdf só lê JPG e PNG, e a imagem do tema pode ser WebP e muito pesada: aqui ela
// é desenhada num canvas, cortada na proporção da folha A4, clareada (misturada ao branco) e exportada como JPG leve.
// 750 px na largura (~90 dpi na A4) basta: o fundo claro aparece a 15% e o da portada é desfocado. Cada fundo
// fica em ~12 KB em vez de ~35 KB, e o PDF só o guarda uma vez, mesmo repetido em todas as páginas.
const LARGURA = 750;
const ALTURA = Math.round(LARGURA * (842 / 595));

function carregar(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("imagem"));
    img.src = url;
  });
}

// `opacidade`: quanto da imagem aparece sobre o branco (0.14 = bem suave, para não atrapalhar a leitura)
export async function prepararFundo(urls: string[], opacidade: number): Promise<string | null> {
  for (const url of urls) {
    try {
      const img = await carregar(url);
      const canvas = document.createElement("canvas");
      canvas.width = LARGURA;
      canvas.height = ALTURA;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, LARGURA, ALTURA);
      // "cover": preenche a folha toda, cortando o que passar
      const escala = Math.max(LARGURA / img.naturalWidth, ALTURA / img.naturalHeight);
      const w = img.naturalWidth * escala;
      const h = img.naturalHeight * escala;
      ctx.globalAlpha = opacidade;
      ctx.drawImage(img, (LARGURA - w) / 2, (ALTURA - h) / 2, w, h);
      return canvas.toDataURL("image/jpeg", 0.7);
    } catch {
      // tenta o próximo fundo
    }
  }
  return null;
}

// Fundo escuro da portada: a imagem é cortada na proporção da folha, desfocada (reduzida e ampliada de novo, que
// funciona em qualquer navegador) e escurecida, para o texto branco por cima continuar legível.
// `desfoque` é quantas vezes a imagem é reduzida antes de ampliar (maior = mais borrada)
export async function prepararCapaEscura(urls: string[], escurecer = 0.3, desfoque = 4): Promise<string | null> {
  for (const url of urls) {
    try {
      const img = await carregar(url);
      const canvas = document.createElement("canvas");
      canvas.width = LARGURA;
      canvas.height = ALTURA;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      const escala = Math.max(LARGURA / img.naturalWidth, ALTURA / img.naturalHeight);
      const w = img.naturalWidth * escala;
      const h = img.naturalHeight * escala;
      // Desfoque: desenha em miniatura e amplia
      const mini = document.createElement("canvas");
      mini.width = Math.round(LARGURA / desfoque);
      mini.height = Math.round(ALTURA / desfoque);
      const mctx = mini.getContext("2d");
      if (!mctx) return null;
      mctx.imageSmoothingQuality = "high";
      mctx.drawImage(img, ((LARGURA - w) / 2) / desfoque, ((ALTURA - h) / 2) / desfoque, w / desfoque, h / desfoque);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(mini, 0, 0, LARGURA, ALTURA);
      ctx.fillStyle = `rgba(0, 0, 0, ${escurecer})`;
      ctx.fillRect(0, 0, LARGURA, ALTURA);
      return canvas.toDataURL("image/jpeg", 0.7);
    } catch {
      // tenta o próximo fundo
    }
  }
  return null;
}
