import { redirect } from "next/navigation";
import { ConfirmarEnlace } from "./ConfirmarEnlace";
import { destinoDoEnlace } from "./destinos";

interface PageProps {
  searchParams: Promise<{ token_hash?: string; type?: string }>;
}

export default async function ConfirmarEnlacePage({ searchParams }: PageProps) {
  const { token_hash: tokenHash, type } = await searchParams;
  const enlace = typeof type === "string" ? destinoDoEnlace(type) : null;
  if (typeof tokenHash !== "string" || !tokenHash || !enlace) redirect("/login?error=auth_callback_failed");

  return <ConfirmarEnlace tokenHash={tokenHash} tipo={enlace.tipo} titulo={enlace.titulo} boton={enlace.boton} />;
}
