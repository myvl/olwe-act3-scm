import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Plan Búho — Autenticación",
  description: "Módulo de autenticación institucional (prototipo no funcional)",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
