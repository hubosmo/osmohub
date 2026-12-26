import type { Metadata } from "next";
import { exigirSessao } from "@/lib/auth/session";
import { PerfilCabecalho } from "@/components/student/cuenta/PerfilCabecalho";
import { CuadroCuenta } from "@/components/student/cuenta/CuadroCuenta";
import { AyudaYDatos } from "@/components/student/cuenta/AyudaYDatos";
import { SecaoDaConta } from "@/components/student/cuenta/SecaoDaConta";
import { TituloDePagina } from "@/components/student/TituloDePagina";
import { fotoDelUsuario, fotoPropia, nombreDelUsuario } from "@/lib/perfil";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function MiCuentaPage() {
  const user = await exigirSessao();
  const nombre = nombreDelUsuario(user);
  const correo = user.email ?? "";
  // Quem entra só com o Google não tem senha nossa para mudar
  const proveedores = (user.app_metadata?.providers as string[] | undefined) ?? [];
  const tienePassword = proveedores.length === 0 || proveedores.includes("email");

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 py-4 lg:max-w-4xl">
      <TituloDePagina cima="configura" baixo="tu cuenta" simples="Mi cuenta" />

      <SecaoDaConta titulo="Perfil" ordem={1}>
        <PerfilCabecalho nombre={nombre} correo={correo} foto={fotoDelUsuario(user)} tieneFotoPropia={fotoPropia(user) !== null} />
      </SecaoDaConta>

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <CuadroCuenta tienePassword={tienePassword} />
        <AyudaYDatos tienePassword={tienePassword} />
      </div>
    </div>
  );
}
