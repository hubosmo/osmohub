import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { Toaster } from "@/components/ui/sonner";
import { TopLoader } from "@/components/layout/TopLoader";
import { SplashScreen } from "@/components/brand/SplashScreen";
import { SCRIPT_SPLASH_JA_VISTO } from "@/lib/splash";
import { MARCA } from "@/lib/brand";
import { fonteCapa } from "@/components/student/fonte-capa";
import { SonsDeClique } from "@/components/layout/SonsDeClique";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: MARCA.corPrincipal,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: `${MARCA.nome} — ${MARCA.slogan}`,
    template: `%s | ${MARCA.nome}`,
  },
  description: MARCA.descricao,
  manifest: "/manifest.webmanifest",
  icons: { icon: MARCA.favicon },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: MARCA.nome,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-419" data-brand={MARCA.id} suppressHydrationWarning>
      <body className={`${montserrat.variable} ${MARCA.recursos.tituloCapa ? fonteCapa.variable : ""}`}>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_SPLASH_JA_VISTO }} />
        <TopLoader />
        <SonsDeClique />
        <QueryProvider>
          <ThemeProvider>
            <SplashScreen />
            {children}
            <Toaster />
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
