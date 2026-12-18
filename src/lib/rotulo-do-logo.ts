// Nome do nível escrito embaixo do "o₂" do logo: minúsculas como no manual da marca ("biología"), mas siglas
// continuam em maiúsculas ("UP 01"). Usado no logo do cabeçalho (CorDoCurso) e na portada do PDF.
export function rotuloDoLogo(nome: string): string {
  return nome
    .trim()
    .split(/\s+/)
    .map((p) => (/^[A-ZÁÉÍÓÚÑ]{2}/.test(p) ? p : p.toLocaleLowerCase("es")))
    .join(" ");
}
