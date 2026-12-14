// Geometria do átomo da página pública. Medidas em % do quadro (quadrado), com o centro em 0,0.
// Como o oxigênio de verdade: dois níveis, com 2 elétrons no de dentro e 6 no de fora. Cada nível é um anel inclinado
// que balança de leve, sem virar; os elétrons correm por ele. `t` é o ângulo percorrido no nível de fora.

export interface Nivel {
  a: number; // metade do eixo maior
  b: number; // metade do eixo menor
  inclinacao: number; // graus
  balanco: number; // quanto a inclinação varia para cada lado, em graus
  ritmo: number; // voltas dos elétrons para cada volta do nível de fora
  defasagem: number; // posição do primeiro elétron, em graus
}

// O anel de dentro é achatado para a metade da frente passar sobre o núcleo. Com estas medidas e defasagens nenhuma
// bolha (nem o nome dela) tapa outra; mudando qualquer uma, ou o tamanho das bolhas, é preciso conferir de novo
export const NIVEIS: Nivel[] = [
  { a: 27, b: 12, inclinacao: 22, balanco: 6, ritmo: 1.5, defasagem: 75 },
  { a: 43, b: 34, inclinacao: -12, balanco: 6, ritmo: 1, defasagem: 9 },
];

export const TEMPO_INICIAL = (70 * Math.PI) / 180; // posição parada (servidor e quem pede menos movimento)

export interface Lugar {
  nivel: number; // índice em NIVEIS
  posicao: number; // qual dos elétrons do nível
  total: number; // quantos elétrons o nível tem
}

const rad = (g: number) => (g * Math.PI) / 180;

// Os dois anéis balançam em sentidos opostos
export const inclinacaoDoNivel = (nivel: number, t: number) =>
  NIVEIS[nivel].inclinacao + NIVEIS[nivel].balanco * Math.sin(t + nivel * Math.PI);

// Onde o elétron está no instante `t`. A profundidade vem só da altura na tela, como num átomo visto um pouco de
// cima: subindo, vai para o fundo (menor, mais apagado, atrás do núcleo); descendo, vem para a frente. Os números são
// arredondados para o servidor e o navegador escreverem o mesmo texto
export function estiloDaBolha({ nivel, posicao, total }: Lugar, t: number, escolhida: boolean) {
  const { a, b, ritmo, defasagem } = NIVEIS[nivel];
  const angulo = ritmo * t + rad(defasagem) + (posicao / total) * 2 * Math.PI;
  const inclinacao = rad(inclinacaoDoNivel(nivel, t));
  const u = a * Math.cos(angulo);
  const v = b * Math.sin(angulo);
  const x = u * Math.cos(inclinacao) - v * Math.sin(inclinacao);
  const y = u * Math.sin(inclinacao) + v * Math.cos(inclinacao);

  const perto = y / NIVEIS[NIVEIS.length - 1].a; // -1 = no alto, ao fundo; 1 = embaixo, à frente
  const escala = (0.96 + 0.18 * perto) * (escolhida ? 1.1 : 1);
  return {
    transform: `translate(calc(-50% + ${x.toFixed(2)}cqw), calc(-50% + ${y.toFixed(2)}cqw)) scale(${escala.toFixed(3)})`,
    opacity: (escolhida ? 1 : 0.9 + 0.1 * perto).toFixed(3),
    filter: `blur(${(escolhida ? 0 : Math.max(0, -perto) * 0.7).toFixed(2)}px)`,
    zIndex: escolhida ? "30" : y >= 0 ? "20" : "5",
  };
}
