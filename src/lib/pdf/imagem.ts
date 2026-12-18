// Fundo das páginas do PDF. O react-pdf só lê JPG e PNG, e a imagem do tema pode ser WebP e muito pesada: aqui ela
// é desenhada num canvas, cortada na proporção da folha A4, clareada (misturada ao branco) e exportada como JPG leve.
const LARGURA = 1050;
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
      return canvas.toDataURL("image/jpeg", 0.82);
    } catch {
      // tenta o próximo fundo
    }
  }
  return null;
}
