"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import ChipCategoria from "@/components/ChipCategoria";
import { fechaCorta } from "@/lib/formato";
import { distanciaKm, formatoDistancia, minutosCaminando } from "@/lib/geo";
import { useStore } from "@/lib/store";
import { CATEGORIAS, type Categoria } from "@/lib/types";
import { useUbicacion } from "@/lib/useUbicacion";

// Leaflet toca `window` al importarse, así que el mapa solo se carga en cliente.
const MapaPlanes = dynamic(() => import("@/components/MapaPlanes"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center">
      <p className="texto-suave text-sm">Cargando mapa…</p>
    </div>
  ),
});

export default function Mapa() {
  const { estado, asistentesDe } = useStore();
  const { posicion, esReal } = useUbicacion();
  const [seleccionado, setSeleccionado] = useState<string | null>(null);
  const [categoria, setCategoria] = useState<Categoria | "Todas">("Todas");

  const planes = useMemo(() => {
    const filtrados =
      categoria === "Todas"
        ? estado.planes
        : estado.planes.filter((p) => p.categoria === categoria);
    return [...filtrados].sort(
      (a, b) => distanciaKm(posicion, a) - distanciaKm(posicion, b),
    );
  }, [estado.planes, categoria, posicion]);

  return (
    <>
      <header className="mb-4">
        <h1 className="text-2xl font-bold">Mapa de planes</h1>
        <p className="texto-suave mt-1 text-sm">
          {planes.length} planes activos ·{" "}
          {esReal
            ? "ordenados desde tu ubicación"
            : "ordenados desde el campus UNISON"}
        </p>
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        {(["Todas", ...CATEGORIAS] as const).map((c) => (
          <button
            key={c}
            onClick={() => setCategoria(c)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              categoria === c
                ? "bg-uni-700 text-white"
                : "texto-suave superficie hover:border-uni-400"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="superficie h-[420px] overflow-hidden rounded-2xl lg:h-[620px]">
          <MapaPlanes
            planes={planes}
            origen={posicion}
            seleccionado={seleccionado}
            onSeleccionar={setSeleccionado}
          />
        </div>

        <ul className="scroll-fino max-h-[620px] space-y-2 overflow-y-auto pr-1">
          {planes.map((plan) => {
            const km = distanciaKm(posicion, plan);
            const activo = plan.id === seleccionado;
            const ocupado = asistentesDe(plan.id).length;
            return (
              <li key={plan.id}>
                <button
                  onClick={() => setSeleccionado(plan.id)}
                  className={`superficie w-full rounded-xl p-3 text-left transition ${
                    activo ? "border-uni-500 ring-2 ring-uni-400/40" : "hover:border-uni-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <ChipCategoria categoria={plan.categoria} />
                    <span className="texto-suave text-xs whitespace-nowrap">
                      {formatoDistancia(km)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-snug font-medium text-pretty">
                    {plan.titulo}
                  </p>
                  <p className="texto-suave mt-1 text-xs">
                    {plan.lugarNombre} · {fechaCorta(plan.inicio)}
                  </p>
                  <p className="texto-suave mt-1 text-xs">
                    {ocupado}/{plan.cupoMax} lugares
                    {km < 3 && ` · ${minutosCaminando(km)} min a pie`}
                  </p>

                  {activo && (
                    <Link
                      href={`/planes/${plan.id}`}
                      className="mt-2.5 inline-block rounded-lg bg-uni-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-uni-600"
                    >
                      Ver detalle →
                    </Link>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
