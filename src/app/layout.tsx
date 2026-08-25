import type { Metadata, Viewport } from "next";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

export const metadata: Metadata = {
  title: "Plan Búho — Universidad de Sonora",
  description:
    "Plataforma exclusiva para estudiantes de la Universidad de Sonora: publica planes, encuéntralos en el mapa y conecta de forma segura.",
};

export const viewport: Viewport = {
  themeColor: "#143567",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
