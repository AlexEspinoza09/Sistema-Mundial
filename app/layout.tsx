import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Barlow_Condensed, JetBrains_Mono } from "next/font/google";
import { AuthProvider } from "@/lib/client/auth";
import { ToastProvider } from "@/lib/client/toast";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-barlow",
  display: "swap",
});
const jbmono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jbmono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mundial · Centro de control",
  description: "Panel de gestion del Mundial de Futbol — selecciones, partidos y posiciones",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${barlow.variable} ${jbmono.variable}`}>
      <body>
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
