import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import { Suspense } from "react";
import { RegisterSW } from "@/components/RegisterSW";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.catalogopokemon.site"),
  title: {
    default: "Coleção Pokémon TCG 30º Aniversário",
    template: "%s · Catálogo Pokémon",
  },
  description:
    "Catálogo da minha coleção Pokémon TCG 30º Aniversário: acompanhe o progresso, veja as cartas que tenho, as repetidas e os preços.",
  applicationName: "Catálogo Pokémon",
  appleWebApp: { capable: true, title: "Catálogo Pokémon", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Catálogo Pokémon",
    title: "Coleção Pokémon TCG 30º Aniversário",
    description: "Progresso da coleção, cartas repetidas e preços.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0f",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${outfit.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Suspense fallback={<div className="h-14 border-b border-border/60" />}>
          <SiteHeader />
        </Suspense>
        {children}
        <RegisterSW />
      </body>
    </html>
  );
}
