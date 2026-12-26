import Link from "next/link";
import { Download, FileText, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { EliminarCuenta } from "@/components/student/cuenta/EliminarCuenta";
import { ConteudoDaLinha, COR_LINHA, LINHA } from "@/components/student/cuenta/Linha";
import { SecaoDaConta } from "@/components/student/cuenta/SecaoDaConta";
import { MARCA } from "@/lib/brand";
import { Dica } from "@/components/ui/Dica";

// Contato, termos, download dos dados e exclusão da conta
export function AyudaYDatos({ tienePassword }: { tienePassword: boolean }) {
  const contato = MARCA.portada.chamadaFinal?.contato;
  const externo = { target: "_blank", rel: "noreferrer" };

  return (
    <SecaoDaConta titulo="Ayuda y datos" ordem={3}>
      <div className="-mx-2 flex flex-col">
        {contato?.email && (
          <Dica texto={contato.email} className="flex">
            <a className={LINHA} style={COR_LINHA} href={`mailto:${contato.email}`}>
              <ConteudoDaLinha icone={Mail}>Escribirnos por correo</ConteudoDaLinha>
            </a>
          </Dica>
        )}
        {contato?.whatsapp && (
          <a className={LINHA} style={COR_LINHA} href={`https://wa.me/${contato.whatsapp}`} {...externo}>
            <ConteudoDaLinha icone={MessageCircle}>WhatsApp</ConteudoDaLinha>
          </a>
        )}
        <Link className={LINHA} style={COR_LINHA} href="/terminos">
          <ConteudoDaLinha icone={FileText}>Términos y condiciones</ConteudoDaLinha>
        </Link>
        <Link className={LINHA} style={COR_LINHA} href="/privacidad">
          <ConteudoDaLinha icone={ShieldCheck}>Política de privacidad</ConteudoDaLinha>
        </Link>
        <a className={LINHA} style={COR_LINHA} href="/mi-cuenta/datos" download>
          <ConteudoDaLinha icone={Download}>Descargar mis datos</ConteudoDaLinha>
        </a>
        <EliminarCuenta tienePassword={tienePassword} />
      </div>
    </SecaoDaConta>
  );
}
