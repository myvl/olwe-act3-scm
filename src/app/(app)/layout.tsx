"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import Avatar from "@/components/Avatar";
import { useStore } from "@/lib/store";
import { MODO_DEMO } from "@/lib/supabase";

const NAV = [
  { href: "/planes", etiqueta: "Planes", icono: "🗓️" },
  { href: "/mapa", etiqueta: "Mapa", icono: "🗺️" },
  { href: "/crear", etiqueta: "Crear", icono: "➕" },
  { href: "/perfil", etiqueta: "Perfil", icono: "👤" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { usuario, listo, cerrarSesion } = useStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (listo && !usuario) router.replace("/");
  }, [listo, usuario, router]);

  if (!listo || !usuario) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <p className="texto-suave text-sm">Cargando…</p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-[var(--borde)] bg-[var(--superficie)]/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <Link href="/planes" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-uni-700 text-xl">
              🦉
            </span>
            <span className="hidden font-semibold sm:block">Plan Búho</span>
          </Link>

          <nav className="ml-auto hidden items-center gap-1 sm:flex">
            {NAV.map((item) => {
              const activo = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    activo
                      ? "bg-uni-100 text-uni-700 dark:bg-uni-800 dark:text-uni-100"
                      : "texto-suave hover:bg-[var(--fondo)]"
                  }`}
                >
                  {item.etiqueta}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-3 sm:ml-2">
            <Link href="/perfil" className="flex items-center gap-2">
              <Avatar perfil={usuario} size="sm" />
              <span className="hidden text-sm font-medium md:block">
                {usuario.nombre.split(" ")[0]}
              </span>
            </Link>
            <button
              onClick={() => {
                cerrarSesion();
                router.replace("/");
              }}
              className="texto-suave text-sm hover:underline"
            >
              Salir
            </button>
          </div>
        </div>

        {MODO_DEMO && (
          <p className="bg-oro-400/15 px-4 py-1.5 text-center text-xs text-oro-500">
            Modo demostración · los datos viven en tu navegador. Configura
            Supabase en <code className="font-mono">.env.local</code> para
            conectar el backend real.
          </p>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:pb-10">
        {children}
      </main>

      {/* Barra inferior en móvil */}
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-[var(--borde)] bg-[var(--superficie)]/95 backdrop-blur sm:hidden">
        {NAV.map((item) => {
          const activo = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] ${
                activo ? "text-uni-600 dark:text-uni-200" : "texto-suave"
              }`}
            >
              <span className="text-lg leading-none">{item.icono}</span>
              {item.etiqueta}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
