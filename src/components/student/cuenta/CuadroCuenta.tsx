import { CambiarContrasena } from "@/components/student/cuenta/CambiarContrasena";
import { CerrarSesion } from "@/components/student/cuenta/CerrarSesion";
import { Preferencias } from "@/components/student/cuenta/Preferencias";
import { SecaoDaConta } from "@/components/student/cuenta/SecaoDaConta";

// Senha, tema, som e saída
export function CuadroCuenta({ tienePassword }: { tienePassword: boolean }) {
  return (
    <SecaoDaConta titulo="Cuenta" ordem={2}>
      <div className="-mx-2 flex flex-col">
        {tienePassword && <CambiarContrasena />}
        <Preferencias />
        <CerrarSesion />
      </div>
      <p className="mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
        {tienePassword ? "" : "Ingresas con Google. "}Tu cuenta se usa en un dispositivo a la vez.
      </p>
    </SecaoDaConta>
  );
}
