import { MARCA } from "@/lib/brand";
import { BolhaDeContato } from "./BolhaDeContato";

// Contatos da marca como bolhas, no desenho dos elétrons do átomo. Só aparece o que estiver preenchido em
// MARCA.portada.chamadaFinal.contato; sem nenhum, o bloco inteiro some
export function ContatosDaMarca() {
  const contato = MARCA.portada.chamadaFinal?.contato;
  if (!contato) return null;
  const bolhas: { tipo: "whatsapp" | "instagram" | "email"; nome: string; href: string; externo: boolean }[] = [];
  if (contato.whatsapp) bolhas.push({ tipo: "whatsapp", nome: "WhatsApp", href: `https://wa.me/${contato.whatsapp}`, externo: true });
  if (contato.instagram) bolhas.push({ tipo: "instagram", nome: "Instagram", href: `https://instagram.com/${contato.instagram}`, externo: true });
  if (contato.email) bolhas.push({ tipo: "email", nome: "Email", href: `mailto:${contato.email}`, externo: false });
  if (bolhas.length === 0) return null;

  return (
    <div className="flex flex-col items-center gap-3 md:items-start">
      <p className="text-sm" style={{ color: "var(--text-muted)" }}>¿Tenés dudas? Escribinos</p>
      <div className="flex flex-wrap justify-center gap-4 md:justify-start">
        {bolhas.map((bolha, i) => <BolhaDeContato key={bolha.tipo} {...bolha} atraso={i * 0.6} />)}
      </div>
    </div>
  );
}
