// Chave para reconhecer o mesmo termo escrito de outro jeito: sem maiúsculas, sem acento e no singular.
// O ñ fica, porque muda a palavra. Função pura, usada pelo editor e pelo servidor.
export function chaveDoTermo(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u0302\u0308]/g, "")
    .normalize("NFC")
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((palavra) => (palavra.length > 3 ? palavra.replace(/(es|s)$/, "") : palavra))
    .join(" ");
}

// Sugestões do glossário: o nome contém o que foi digitado, ou o trecho selecionado contém o nome
export function termoCombina(nome: string, busca: string): boolean {
  const n = chaveDoTermo(nome);
  const b = chaveDoTermo(busca);
  return n.includes(b) || ` ${b} `.includes(` ${n} `);
}
