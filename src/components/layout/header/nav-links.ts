// «Simulaciones» (/simulaciones) volta ao menu quando houver simulações; a página continua existindo
export const OTHER_NAV = [
  { href: "/videos", label: "VIDEOS" },
  { href: "/cuestionarios", label: "CUESTIONARIOS" },
  { href: "/plan-de-estudios", label: "MI PLAN" },
];

export function isCursosActive(pathname: string) {
  return pathname === "/cursos" || pathname.startsWith("/cursos/");
}

export function isPathActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}
