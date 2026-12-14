// Geometria do átomo da página pública. Medidas em % do quadro (quadrado), com o centro em 0,0.
// Como o oxigênio de verdade: dois níveis, com 2 elétrons no de dentro e 6 no de fora. Cada nível é um anel cujo plano
// se mexe no espaço: a inclinação vai e volta e ele abre e fecha um pouco. Os elétrons correm por ele. `t` é o ângulo percorrido no nível de fora.

export interface Nivel {
  a: number; // metade do eixo maior
  b: number; // metade do eixo menor
  inclinacao: number; // graus
  balanco: number; // quanto a inclinação varia para cada lado, em graus
  abertura: number; // quanto o eixo menor cresce e encolhe (fração de `b`)
  ritmo: number; // voltas dos elétrons para cada volta do nível de fora
  defasagem: number; // posição do primeiro elétron, em graus
}

// O anel de dentro é achatado para a metade da frente passar sobre o núcleo. Com estas medidas e defasagens nenhuma
// bolha (nem o nome dela) tapa outra; mudando qualquer uma, ou o tamanho das bolhas, é preciso conferir de novo
export const NIVEIS: Nivel[] = [
  { a: 27, b: 12, inclinacao: 22, balanco: 30, abertura: 0.15, ritmo: 1.5, defasagem: 78 },
  { a: 43, b: 34, inclinacao: -12, balanco: 30, abertura: 0.15, ritmo: 1, defasagem: 54 },
];

export const TEMPO_INICIAL = (70 * Math.PI) / 180; // posição parada (servidor e quem pede menos movimento)

export interface Lugar {
  nivel: number; // índice em NIVEIS
  posicao: number; // qual dos elétrons do nível
  total: number; // quantos elétrons o nível tem
}

const rad = (g: number) => (g * Math.PI) / 180;

// Como o anel está no instante `t`. Os dois níveis se mexem em sentidos opostos
export function anelDoNivel(nivel: number, t: number) {
  const { b, inclinacao, balanco, abertura } = NIVEIS[nivel];
  const fase = t + nivel * Math.PI;
  return { inclinacao: inclinacao + balanco * Math.sin(fase), b: b * (1 + abertura * Math.cos(fase)) };
}

export const caminhoDoAnel = (a: number, b: number) =>
  `M ${-a} 0 A ${a} ${b.toFixed(2)} 0 1 1 ${a} 0 A ${a} ${b.toFixed(2)} 0 1 1 ${-a} 0`;

// Centro do elétron no instante `t`
function posicaoDaBolha({ nivel, posicao, total }: Lugar, t: number) {
  const { a, ritmo, defasagem } = NIVEIS[nivel];
  const anel = anelDoNivel(nivel, t);
  const angulo = ritmo * t + rad(defasagem) + (posicao / total) * 2 * Math.PI;
  const inclinacao = rad(anel.inclinacao);
  const u = a * Math.cos(angulo);
  const v = anel.b * Math.sin(angulo);
  return { x: u * Math.cos(inclinacao) - v * Math.sin(inclinacao), y: u * Math.sin(inclinacao) + v * Math.cos(inclinacao) };
}

const escalaDaBolha = (y: number, escolhida: boolean) => (0.96 + 0.18 * (y / NIVEIS[NIVEIS.length - 1].a)) * (escolhida ? 1.1 : 1);

// O nome (embaixo da bolha) some enquanto passaria por cima do «O₂» do núcleo, e volta aos poucos ao sair. Atrás do
// núcleo não precisa: a esfera já o cobre. `letras` é o comprimento do nome, para estimar a largura dele
export function opacidadeDoNome(lugar: Lugar, t: number, escolhida: boolean, letras: number) {
  const { x, y } = posicaoDaBolha(lugar, t);
  if (!escolhida && y < 0) return "1";
  const alturaDoNome = y + 6 * escalaDaBolha(y, escolhida) + 2.5;
  const folgaX = Math.abs(x) - (letras * 0.72 + 6);
  const folgaY = Math.abs(alturaDoNome) - 5.5;
  return Math.min(1, Math.max(0, Math.max(folgaX, folgaY) / 3)).toFixed(2);
}

// Onde o elétron está no instante `t`. A profundidade vem só da altura na tela, como num átomo visto um pouco de
// cima: subindo, vai para o fundo (menor, mais apagado, atrás do núcleo); descendo, vem para a frente. Os números são
// arredondados para o servidor e o navegador escreverem o mesmo texto
export function estiloDaBolha(lugar: Lugar, t: number, escolhida: boolean) {
  const { x, y } = posicaoDaBolha(lugar, t);
  const perto = y / NIVEIS[NIVEIS.length - 1].a; // -1 = no alto, ao fundo; 1 = embaixo, à frente
  const escala = escalaDaBolha(y, escolhida);
  return {
    transform: `translate(calc(-50% + ${x.toFixed(2)}cqw), calc(-50% + ${y.toFixed(2)}cqw)) scale(${escala.toFixed(3)})`,
    opacity: (escolhida ? 1 : 0.9 + 0.1 * perto).toFixed(3),
    filter: `blur(${(escolhida ? 0 : Math.max(0, -perto) * 0.7).toFixed(2)}px)`,
    zIndex: escolhida ? "30" : y >= 0 ? "20" : "5",
  };
}
