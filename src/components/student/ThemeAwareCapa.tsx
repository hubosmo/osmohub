type Props = {
  capaUrlDark: string | null;
  capaUrlLight: string | null;
  alt: string;
  className?: string;
};

// Capa com uma imagem para cada tema. As duas entram na página e o CSS esconde a do tema que não está em uso
// (.capa-escura / .capa-clara em globals.css): ao trocar de tema a outra já está baixada e a troca é instantânea,
// sem esperar JavaScript nem rede, e a página já nasce com a capa certa no tema claro.
export function ThemeAwareCapa({ capaUrlDark, capaUrlLight, alt, className = "" }: Props) {
  const escura = capaUrlDark ?? capaUrlLight;
  const clara = capaUrlLight ?? capaUrlDark;
  if (!escura || !clara) return null;
  // Mesma imagem nos dois temas: só uma
  if (escura === clara) {
    // eslint-disable-next-line @next/next/no-img-element -- capa externa (Supabase Storage) com proporção definida pelo contêiner
    return <img src={escura} alt={alt} className={className} />;
  }
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- capa externa (Supabase Storage) com proporção definida pelo contêiner */}
      <img src={escura} alt={alt} className={`${className} capa-escura`} />
      {/* eslint-disable-next-line @next/next/no-img-element -- idem; a do outro tema baixa com prioridade baixa */}
      <img src={clara} alt={alt} aria-hidden={alt === "" ? undefined : true} fetchPriority="low" className={`${className} capa-clara`} />
    </>
  );
}
