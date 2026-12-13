"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

// Seção que aparece subindo de leve quando chega à tela, só na primeira vez. O que já está visível ao abrir a
// página não é escondido, e sem JavaScript tudo aparece. O desenho fica em globals.css (.revela).
export function RevelarAoRolar({ className, ...props }: ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.revelar = "esperando";

    const observador = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting) return;
      delete el.dataset.revelar;
      observador.disconnect();
    }, { rootMargin: "0px 0px -60px 0px" });
    observador.observe(el);

    return () => {
      observador.disconnect();
      delete el.dataset.revelar;
    };
  }, []);

  return <section ref={ref} className={cn("revela", className)} {...props} />;
}
