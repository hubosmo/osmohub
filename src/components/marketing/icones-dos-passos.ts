import { BookOpen, ClipboardCheck, Images, PlayCircle } from "lucide-react";
import type { PassoDoMetodo } from "@/lib/brand";

// Ícone de cada passo de «así se estudia»: o mesmo nas bolhas do mapa, nas abas do celular e nas abas do popup
export const ICONES_DOS_PASSOS: Record<PassoDoMetodo["id"], typeof PlayCircle> = { video: PlayCircle, articulo: BookOpen, atlas: Images, cuestionario: ClipboardCheck };
