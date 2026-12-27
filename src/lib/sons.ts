// Sons do sistema, gerados por código (Web Audio). Só as comemorações de conquista usam arquivo (CC0, ver
// public/sons/LICENCAS.md), baixado na primeira vez que toca. Só no navegador.
export const CHAVE_SOM = "osmo_som"; // "off" desliga; qualquer outro valor (ou nenhum) deixa ligado

export type Som = "clique" | "cartao" | "selecao" | "certo" | "errado" | "salvo" | "concluido" | "aprovado" | "premio" | "transicao" | SomDeArquivo;
type SomDeArquivo = "vitoria" | "logro";

// inicio e duracao em segundos; ate = frequência final, para a nota deslizar
type Nota = { freq: number; inicio: number; duracao: number; volume: number; tipo?: OscillatorType; ate?: number };

const nota = (freq: number, inicio: number, duracao: number, volume: number, tipo: OscillatorType = "sine"): Nota =>
  ({ freq, inicio, duracao, volume, tipo });

const ARQUIVOS: Record<SomDeArquivo, { url: string; volume: number }> = {
  vitoria: { url: "/sons/vitoria.mp3", volume: 0.5 },
  logro: { url: "/sons/logro.mp3", volume: 0.45 },
};

const SONS: Record<Exclude<Som, "transicao" | SomDeArquivo>, Nota[]> = {
  clique: [{ freq: 320, ate: 950, inicio: 0, duracao: 0.09, volume: 0.13 }], // bolha de ar (oxigênio)
  cartao: [
    { freq: 300, ate: 700, inicio: 0, duracao: 0.07, volume: 0.11 },
    { freq: 480, ate: 1100, inicio: 0.07, duracao: 0.08, volume: 0.1 },
  ], // bolha dupla
  selecao: [nota(480, 0, 0.08, 0.08)],
  certo: [523.25, 659.25, 783.99].map((f, i) => nota(f, i * 0.1, 0.35, 0.25)),
  errado: [{ freq: 220, ate: 110, inicio: 0, duracao: 0.4, volume: 0.18, tipo: "sawtooth" }],
  salvo: [{ freq: 520, ate: 880, inicio: 0, duracao: 0.14, volume: 0.12 }],
  concluido: [523.25, 659.25, 783.99, 1046.5].map((f, i) => nota(f, i * 0.1, i === 3 ? 0.6 : 0.25, 0.18, "triangle")),
  // Formou um O₂ no carrinho: pulsos cada vez mais fortes e agudos enquanto o carrinho treme e, no ápice (1,1 s),
  // duas «moedas» e um brilho subindo
  premio: [
    ...Array.from({ length: 8 }, (_, i) => nota(150 + i * 45, 0.43 + i * 0.082, 0.07, 0.04 + i * 0.014, "triangle")),
    nota(987.77, 1.1, 0.09, 0.13, "triangle"),
    nota(1318.51, 1.19, 0.4, 0.15, "triangle"),
    ...[1567.98, 1975.53, 2637.02].map((f, i) => nota(f, 1.3 + i * 0.07, 0.32, 0.07)),
  ],
  aprovado: [
    ...[392, 523.25, 659.25].map((f, i) => nota(f, 0.3 + i * 0.12, 0.2, 0.16, "triangle")),
    nota(783.99, 0.66, 0.18, 0.16, "triangle"),
    nota(1046.5, 0.84, 0.8, 0.18, "triangle"),
  ],
};

let contexto: AudioContext | null = null;

// Troca de página: um sopro de ar (ruído filtrado que sobe de tom), bem baixo, em vez de uma nota
function soprar(ctx: AudioContext): void {
  const duracao = 0.32;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duracao), ctx.sampleRate);
  const amostras = buffer.getChannelData(0);
  for (let i = 0; i < amostras.length; i++) amostras[i] = Math.random() * 2 - 1;

  const ruido = ctx.createBufferSource();
  const filtro = ctx.createBiquadFilter();
  const ganho = ctx.createGain();
  const t = ctx.currentTime;
  ruido.buffer = buffer;
  filtro.type = "bandpass";
  filtro.Q.value = 0.8;
  filtro.frequency.setValueAtTime(350, t);
  filtro.frequency.exponentialRampToValueAtTime(1500, t + duracao);
  // Entra e sai aos poucos, para não estalar
  ganho.gain.setValueAtTime(0.001, t);
  ganho.gain.exponentialRampToValueAtTime(0.25, t + duracao * 0.45);
  ganho.gain.exponentialRampToValueAtTime(0.001, t + duracao);
  ruido.connect(filtro);
  filtro.connect(ganho);
  ganho.connect(ctx.destination);
  ruido.start(t);
  ruido.stop(t + duracao);
}

const decodificados = new Map<string, Promise<AudioBuffer>>();

async function tocarArquivo(ctx: AudioContext, { url, volume }: { url: string; volume: number }): Promise<void> {
  let audio = decodificados.get(url);
  if (!audio) {
    audio = fetch(url).then((r) => r.arrayBuffer()).then((dados) => ctx.decodeAudioData(dados));
    decodificados.set(url, audio);
  }
  try {
    const fonte = ctx.createBufferSource();
    const ganho = ctx.createGain();
    fonte.buffer = await audio;
    ganho.gain.value = volume;
    fonte.connect(ganho);
    ganho.connect(ctx.destination);
    fonte.start();
  } catch {
    decodificados.delete(url); // falhou ao baixar: tenta de novo na próxima
  }
}

export function somLigado(): boolean {
  try {
    return window.localStorage.getItem(CHAVE_SOM) !== "off";
  } catch {
    return true;
  }
}

export function tocarSom(som: Som): void {
  try {
    // O navegador só libera áudio depois que a pessoa interage com a página
    if (!somLigado() || navigator.userActivation?.hasBeenActive === false) return;
    contexto ??= new AudioContext();
    if (contexto.state === "suspended") void contexto.resume();
    if (som === "transicao") return soprar(contexto);
    if (som === "vitoria" || som === "logro") return void tocarArquivo(contexto, ARQUIVOS[som]);

    for (const n of SONS[som]) {
      const osc = contexto.createOscillator();
      const ganho = contexto.createGain();
      osc.connect(ganho);
      ganho.connect(contexto.destination);
      osc.type = n.tipo ?? "sine";
      const t = contexto.currentTime + n.inicio;
      osc.frequency.setValueAtTime(n.freq, t);
      if (n.ate) osc.frequency.exponentialRampToValueAtTime(n.ate, t + n.duracao);
      ganho.gain.setValueAtTime(n.volume, t);
      ganho.gain.exponentialRampToValueAtTime(0.001, t + n.duracao);
      osc.start(t);
      osc.stop(t + n.duracao);
    }
  } catch {}
}

// Para sons que não podem se perder: sem nenhuma interação ainda (página recém-aberta), o navegador bloqueia o áudio,
// então toca no primeiro clique ou tecla. Devolve a função que cancela a espera (ex.: o aviso já saiu da tela).
export function tocarSomQuandoPuder(som: Som): () => void {
  if (navigator.userActivation?.hasBeenActive !== false) {
    tocarSom(som);
    return () => {};
  }
  const eventos = ["pointerup", "keydown"] as const;
  const cancelar = () => eventos.forEach((e) => window.removeEventListener(e, tocar, true));
  function tocar() {
    cancelar();
    tocarSom(som);
  }
  eventos.forEach((e) => window.addEventListener(e, tocar, true));
  return cancelar;
}
