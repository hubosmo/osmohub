import { BookMarked, Box, HelpCircle, KeyRound, LayoutDashboard, LayoutPanelLeft, Megaphone, Wallet, type LucideIcon } from "lucide-react";
import { MARCA } from "@/lib/brand";

// `movil`: página de administração, adaptada ao celular. As de criar conteúdo (movil: false) ficam para o computador
export type ItemAdmin = { href: string; label: string; icon: LucideIcon; movil: boolean };

const VENDE = MARCA.recursos.controleDeAcesso;

export const ADMIN_NAV: ItemAdmin[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, movil: true },
  ...(VENDE ? [{ href: "/admin/finanzas", label: "Finanzas", icon: Wallet, movil: true }] : []),
  ...(VENDE ? [{ href: "/admin/accesos", label: "Accesos", icon: KeyRound, movil: true }] : []),
  { href: "/admin/content", label: "Contenido", icon: LayoutPanelLeft, movil: false },
  { href: "/admin/quizzes", label: "Quizzes", icon: HelpCircle, movil: false },
  { href: "/admin/modelos-3d", label: "Modelos 3D", icon: Box, movil: false },
  { href: "/admin/glosario", label: "Glosario", icon: BookMarked, movil: false },
  { href: "/admin/novedades", label: "Novedades", icon: Megaphone, movil: false },
  // "Simulaciones" (/admin/simulaciones) e "Usuarios" (/admin/usuarios) voltam ao menu quando as páginas existirem
];

// Os dois grupos do menu, na ordem em que aparecem (na Osmo a administração tem só o Dashboard)
export const GRUPOS_ADMIN = [
  { titulo: "Administración", itens: ADMIN_NAV.filter((i) => i.movil) },
  { titulo: "Contenido", itens: ADMIN_NAV.filter((i) => !i.movil) },
];

// "/admin" só fica ativo na própria página; as outras também nas subpáginas
export const itemAtivo = (pathname: string, href: string): boolean =>
  href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
