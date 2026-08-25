"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import TarjetaPlan from "@/components/TarjetaPlan";
import { distanciaKm } from "@/lib/geo";
import { useStore } from "@/lib/store";
import { CATEGORIAS, type Categoria } from "@/lib/types";
import { useUbicacion } from "@/lib/useUbicacion";

type Orden = "proximos" | "cerca" | "cupo";

export default function Feed() {
  const { estado, usuario, motivoBloqueo, asistentesDe } = useStore();
  const { posicion, esReal, estado: estadoGeo } = useUbicacion();

  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState<Categoria | "Todas">("Todas");
  const [orden, setOrden] = useState<Orden>("proximos");
  const [soloElegibles, setSoloElegibles] = useState(false);

  const planes = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    const filtrados = estado.planes.filter((p) => {
      if (categoria !== "Todas" && p.categoria !== categoria) return false;
      if (soloElegibles && motivoBloqueo(p)) return false;
      if (!texto) return true;
      return (
        p.titulo.toLowerCase().includes(texto) ||
        p.descripcion.toLowerCase().includes(texto) ||
        p.lugarNombre.toLowerCase().includes(texto)
      );
    });

    return filtrados.sort((a, b) => {
      if (orden === "cerca") {
        return distanciaKm(posicion, a) - distanciaKm(posicion, b);
      }
      if (orden === "cupo") {
        const libreA = a.cupoMax - asistentesDe(a.id).length;
        const libreB = b.cupoMax - asistentesDe(b.id).length;
        return libreB - libreA;
      }
      return a.inicio.localeCompare(b.inicio);
    });
  }, [
    estado.planes,
    busqueda,
    categoria,
    orden,
    soloElegibles,
    posicion,
    motivoBloqueo,
    asistentesDe,
  ]);

  const misPlanes = estado.asistencias.filter(
    (a) => a.perfilId === usuario?.id,
  ).length;

  return (
    <>
      <header className="mb-6">
        <h1 className="text-2xl font-bold">
          Hola, {usuario?.nombre.split(" ")[0]} 👋
        </h1>
        <p className="texto-suave mt-1 text-sm">
          {misPlanes > 0
            ? `Tienes ${misPlanes} ${misPlanes === 1 ? "plan" : "planes"} en tu agenda.`
            : "Aún no te unes a ningún plan. Encuentra uno abajo."}
          {estadoGeo === "denegado" && (
            <span className="ml-1">
              Las distancias se calculan desde el campus (no diste permiso de
              ubicación).
            </span>
          )}
          {esReal && (
            <span className="ml-1">
              Distancias calculadas desde tu ubicación real.
            </span>
          )}
        </p>
      </header>

      {/* Controles */}
      <div className="superficie mb-6 rounded-2xl p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <span
              aria-hidden
              className="absolute top-1/2 left-3 -translate-y-1/2 text-sm opacity-50"
            >
              🔎
            </span>
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por título, descripción o lugar…"
              aria-label="Buscar planes"
              className="w-full rounded-xl border border-[var(--borde)] bg-[var(--fondo)] py-2.5 pr-3 pl-9 text-sm outline-none focus:ring-2 focus:ring-uni-400"
            />
          </div>

          <select
            value={orden}
            onChange={(e) => setOrden(e.target.value as Orden)}
            aria-label="Ordenar planes"
            className="rounded-xl border border-[var(--borde)] bg-[var(--fondo)] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-uni-400"
          >
            <option value="proximos">Más próximos</option>
            <option value="cerca">Más cerca de mí</option>
            <option value="cupo">Con más lugares</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {(["Todas", ...CATEGORIAS] as const).map((c) => (
            <button
              key={c}
              onClick={() => setCategoria(c)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                categoria === c
                  ? "bg-uni-700 text-white"
                  : "texto-suave bg-[var(--fondo)] hover:bg-uni-100 dark:hover:bg-uni-800"
              }`}
            >
              {c}
            </button>
          ))}

          <label className="texto-suave ml-auto flex cursor-pointer items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={soloElegibles}
              onChange={(e) => setSoloElegibles(e.target.checked)}
              className="h-4 w-4 accent-uni-600"
            />
            Solo los que puedo unirme
          </label>
        </div>
      </div>

      {planes.length === 0 ? (
        <div className="superficie rounded-2xl p-12 text-center">
          <p className="text-3xl">🪹</p>
          <p className="mt-3 font-medium">No hay planes con esos filtros</p>
          <p className="texto-suave mt-1 text-sm">
            Prueba con otra categoría, o sé quien lo organice.
          </p>
          <Link
            href="/crear"
            className="mt-5 inline-block rounded-xl bg-uni-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-uni-600"
          >
            Crear un plan
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {planes.map((plan) => (
            <TarjetaPlan key={plan.id} plan={plan} origen={posicion} />
          ))}
        </div>
      )}
    </>
  );
}
