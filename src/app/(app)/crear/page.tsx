"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ChipCategoria from "@/components/ChipCategoria";
import { paraInputFecha } from "@/lib/formato";
import { CAMPUS_UNISON } from "@/lib/geo";
import { useStore } from "@/lib/store";
import { CATEGORIAS, type Categoria } from "@/lib/types";
import type { Coordenada } from "@/lib/useUbicacion";

const SelectorUbicacion = dynamic(
  () => import("@/components/SelectorUbicacion"),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-full place-items-center">
        <p className="texto-suave text-sm">Cargando mapa…</p>
      </div>
    ),
  },
);

/** Atajos a lugares frecuentes del campus, para no obligar a buscar en el mapa. */
const LUGARES = [
  { nombre: "Biblioteca Central UNISON", lat: 29.0839, lng: -110.9605 },
  { nombre: "Canchas deportivas UNISON", lat: 29.0861, lng: -110.9634 },
  { nombre: "Cafetería Central UNISON", lat: 29.0832, lng: -110.959 },
  { nombre: "Teatro Emiliana de Zubeldía", lat: 29.0817, lng: -110.9578 },
  { nombre: "Plaza Zaragoza, Centro", lat: 29.073, lng: -110.9559 },
  { nombre: "Cerro de la Campana", lat: 29.0871, lng: -110.9509 },
];

export default function Crear() {
  const router = useRouter();
  const { crearPlan } = useStore();

  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categoria, setCategoria] = useState<Categoria>("Académico");
  const [inicio, setInicio] = useState(
    paraInputFecha(new Date(Date.now() + 24 * 3600_000)),
  );
  const [duracionMin, setDuracionMin] = useState(120);
  const [cupoMax, setCupoMax] = useState(10);
  const [lugarNombre, setLugarNombre] = useState(LUGARES[0].nombre);
  const [coord, setCoord] = useState<Coordenada>({
    lat: LUGARES[0].lat,
    lng: LUGARES[0].lng,
  });
  const [semestreMin, setSemestreMin] = useState(0);
  const [soloForaneos, setSoloForaneos] = useState(false);

  function publicar(e: React.FormEvent) {
    e.preventDefault();
    const plan = crearPlan({
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      categoria,
      inicio: new Date(inicio).toISOString(),
      duracionMin,
      lugarNombre: lugarNombre.trim() || "Ubicación en el mapa",
      lat: coord.lat,
      lng: coord.lng,
      cupoMax,
      requisitos: {
        ...(semestreMin > 0 ? { semestreMin } : {}),
        ...(soloForaneos ? { soloForaneos: true } : {}),
      },
    });
    router.push(`/planes/${plan.id}`);
  }

  return (
    <>
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Crear un plan</h1>
        <p className="texto-suave mt-1 text-sm">
          Solo estudiantes verificados verán tu publicación. Tú decides el cupo y
          quién puede unirse.
        </p>
      </header>

      <form onSubmit={publicar} className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="superficie rounded-2xl p-5">
            <h2 className="text-sm font-semibold">1. ¿De qué se trata?</h2>

            <label htmlFor="titulo" className="mt-4 block text-sm font-medium">
              Título
            </label>
            <input
              id="titulo"
              required
              maxLength={80}
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej. Repaso de Estructuras de Datos antes del parcial"
              className="mt-2 w-full rounded-xl border border-[var(--borde)] bg-[var(--fondo)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-uni-400"
            />

            <label
              htmlFor="descripcion"
              className="mt-4 block text-sm font-medium"
            >
              Descripción
            </label>
            <textarea
              id="descripcion"
              required
              rows={4}
              maxLength={500}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Qué van a hacer, qué llevar, si hay que saber algo previo…"
              className="mt-2 w-full resize-y rounded-xl border border-[var(--borde)] bg-[var(--fondo)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-uni-400"
            />
            <p className="texto-suave mt-1 text-right text-xs">
              {descripcion.length}/500
            </p>

            <p className="mt-4 text-sm font-medium">Categoría</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {CATEGORIAS.map((c) => (
                <button
                  key={c}
                  type="button"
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
            </div>
          </section>

          <section className="superficie rounded-2xl p-5">
            <h2 className="text-sm font-semibold">2. ¿Cuándo y dónde?</h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="inicio" className="block text-sm font-medium">
                  Fecha y hora de inicio
                </label>
                <input
                  id="inicio"
                  type="datetime-local"
                  required
                  value={inicio}
                  onChange={(e) => setInicio(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-[var(--borde)] bg-[var(--fondo)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-uni-400"
                />
              </div>
              <div>
                <label htmlFor="duracion" className="block text-sm font-medium">
                  Duración (minutos)
                </label>
                <input
                  id="duracion"
                  type="number"
                  min={15}
                  step={15}
                  value={duracionMin}
                  onChange={(e) => setDuracionMin(Number(e.target.value))}
                  className="mt-2 w-full rounded-xl border border-[var(--borde)] bg-[var(--fondo)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-uni-400"
                />
              </div>
            </div>

            <label htmlFor="lugar" className="mt-4 block text-sm font-medium">
              Nombre del lugar
            </label>
            <input
              id="lugar"
              required
              value={lugarNombre}
              onChange={(e) => setLugarNombre(e.target.value)}
              className="mt-2 w-full rounded-xl border border-[var(--borde)] bg-[var(--fondo)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-uni-400"
            />

            <div className="mt-3 flex flex-wrap gap-2">
              {LUGARES.map((l) => (
                <button
                  key={l.nombre}
                  type="button"
                  onClick={() => {
                    setLugarNombre(l.nombre);
                    setCoord({ lat: l.lat, lng: l.lng });
                  }}
                  className="texto-suave rounded-lg bg-[var(--fondo)] px-2.5 py-1 text-xs hover:bg-uni-100 dark:hover:bg-uni-800"
                >
                  {l.nombre}
                </button>
              ))}
            </div>

            <p className="texto-suave mt-4 text-xs">
              Toca el mapa para mover el pin exacto del punto de reunión.
            </p>
            <div className="mt-2 h-64 overflow-hidden rounded-xl border border-[var(--borde)]">
              <SelectorUbicacion valor={coord} onElegir={setCoord} />
            </div>
            <p className="texto-suave mt-2 font-mono text-xs">
              lat {coord.lat.toFixed(5)} · lng {coord.lng.toFixed(5)}
            </p>
          </section>

          <section className="superficie rounded-2xl p-5">
            <h2 className="text-sm font-semibold">3. Quién puede unirse</h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cupo" className="block text-sm font-medium">
                  Cupo máximo
                </label>
                <input
                  id="cupo"
                  type="number"
                  min={2}
                  max={200}
                  value={cupoMax}
                  onChange={(e) => setCupoMax(Number(e.target.value))}
                  className="mt-2 w-full rounded-xl border border-[var(--borde)] bg-[var(--fondo)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-uni-400"
                />
              </div>
              <div>
                <label htmlFor="semmin" className="block text-sm font-medium">
                  Semestre mínimo
                </label>
                <select
                  id="semmin"
                  value={semestreMin}
                  onChange={(e) => setSemestreMin(Number(e.target.value))}
                  className="mt-2 w-full rounded-xl border border-[var(--borde)] bg-[var(--fondo)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-uni-400"
                >
                  <option value={0}>Sin restricción</option>
                  {[2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      {n}° o superior
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl bg-[var(--fondo)] p-3">
              <input
                type="checkbox"
                checked={soloForaneos}
                onChange={(e) => setSoloForaneos(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-uni-600"
              />
              <span className="text-sm">
                Solo para estudiantes foráneos
                <span className="texto-suave block text-xs">
                  Útil para planes de bienvenida e integración.
                </span>
              </span>
            </label>
          </section>
        </div>

        {/* Vista previa */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="texto-suave mb-2 text-xs font-medium">Vista previa</p>
          <div className="superficie rounded-2xl p-4">
            <ChipCategoria categoria={categoria} />
            <h3 className="mt-3 leading-snug font-semibold text-pretty">
              {titulo || "Título de tu plan"}
            </h3>
            <p className="texto-suave mt-2 line-clamp-4 text-sm">
              {descripcion || "La descripción aparecerá aquí."}
            </p>
            <dl className="texto-suave mt-4 space-y-1.5 text-sm">
              <div className="flex items-center gap-2">
                <span aria-hidden>🕒</span>
                <dd>
                  {inicio
                    ? new Date(inicio).toLocaleString("es-MX", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Sin fecha"}
                </dd>
              </div>
              <div className="flex items-center gap-2">
                <span aria-hidden>📍</span>
                <dd className="truncate">{lugarNombre}</dd>
              </div>
              <div className="flex items-center gap-2">
                <span aria-hidden>👥</span>
                <dd>{cupoMax} lugares</dd>
              </div>
            </dl>

            {(semestreMin > 0 || soloForaneos) && (
              <p className="texto-suave mt-3 rounded-lg bg-[var(--fondo)] px-3 py-2 text-xs">
                🔒{" "}
                {[
                  semestreMin > 0 ? `${semestreMin}° o superior` : null,
                  soloForaneos ? "Solo foráneos" : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="mt-4 w-full rounded-xl bg-uni-700 px-4 py-3 font-semibold text-white transition hover:bg-uni-600 active:scale-[.99]"
          >
            Publicar plan
          </button>
          <p className="texto-suave mt-2 text-center text-xs">
            Te unes automáticamente como anfitrión.
          </p>
        </aside>
      </form>
    </>
  );
}
