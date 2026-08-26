"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Avatar from "@/components/Avatar";
import Chat from "@/components/Chat";
import ChipCategoria from "@/components/ChipCategoria";
import { duracionTexto, fechaLarga } from "@/lib/formato";
import { distanciaKm, formatoDistancia, minutosCaminando } from "@/lib/geo";
import { useStore } from "@/lib/store";
import { useUbicacion } from "@/lib/useUbicacion";

const MapaPlanes = dynamic(() => import("@/components/MapaPlanes"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center">
      <p className="texto-suave text-sm">Cargando mapa…</p>
    </div>
  ),
});

export default function DetallePlan() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { posicion } = useUbicacion();
  const {
    planPorId,
    perfilPorId,
    asistentesDe,
    vaAsistir,
    alternarAsistencia,
    motivoBloqueo,
    usuario,
  } = useStore();
  const [aviso, setAviso] = useState<string | null>(null);

  const plan = planPorId(id);

  if (!plan) {
    return (
      <div className="superficie rounded-2xl p-12 text-center">
        <p className="text-3xl">🤔</p>
        <p className="mt-3 font-medium">Este plan ya no existe</p>
        <Link
          href="/planes"
          className="mt-5 inline-block rounded-xl bg-uni-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-uni-600"
        >
          Volver a los planes
        </Link>
      </div>
    );
  }

  const anfitrion = perfilPorId(plan.anfitrionId);
  const asistentes = asistentesDe(plan.id);
  const inscrito = vaAsistir(plan.id);
  const lleno = asistentes.length >= plan.cupoMax;
  const bloqueo = motivoBloqueo(plan);
  const km = distanciaKm(posicion, plan);
  const esAnfitrion = usuario?.id === plan.anfitrionId;
  const porcentaje = Math.min(100, (asistentes.length / plan.cupoMax) * 100);

  const requisitos: string[] = [];
  if (plan.requisitos.semestreMin)
    requisitos.push(`${plan.requisitos.semestreMin}° semestre o superior`);
  if (plan.requisitos.carreras?.length)
    requisitos.push(plan.requisitos.carreras.join(", "));
  if (plan.requisitos.soloForaneos) requisitos.push("Solo estudiantes foráneos");

  function unirse() {
    if (bloqueo) {
      setAviso(bloqueo);
      return;
    }
    if (!inscrito && lleno) {
      setAviso("El cupo está lleno. Te avisaremos si alguien cancela.");
      return;
    }
    setAviso(null);
    alternarAsistencia(plan!.id);
  }

  return (
    <>
      <button
        onClick={() => router.back()}
        className="texto-suave mb-4 text-sm hover:underline"
      >
        ← Volver
      </button>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <article className="superficie rounded-2xl p-6">
            <div className="flex flex-wrap items-center gap-2">
              <ChipCategoria categoria={plan.categoria} />
              {esAnfitrion && (
                <span className="rounded-full bg-oro-400/20 px-2.5 py-0.5 text-xs font-medium text-oro-500">
                  Eres el anfitrión
                </span>
              )}
            </div>

            <h1 className="mt-3 text-2xl leading-tight font-bold text-balance">
              {plan.titulo}
            </h1>

            {anfitrion && (
              <div className="mt-4 flex items-center gap-3">
                <Avatar perfil={anfitrion} />
                <div className="min-w-0">
                  <p className="text-sm font-medium">{anfitrion.nombre}</p>
                  <p className="texto-suave truncate text-xs">
                    {anfitrion.carrera} · {anfitrion.semestre}° semestre
                  </p>
                </div>
              </div>
            )}

            <p className="mt-5 leading-relaxed text-pretty">
              {plan.descripcion}
            </p>

            <dl className="mt-6 grid gap-4 border-t border-[var(--borde)] pt-5 sm:grid-cols-2">
              <div>
                <dt className="texto-suave text-xs">Cuándo</dt>
                <dd className="mt-0.5 text-sm font-medium first-letter:uppercase">
                  {fechaLarga(plan.inicio)}
                </dd>
                <dd className="texto-suave text-xs">
                  Duración estimada: {duracionTexto(plan.duracionMin)}
                </dd>
              </div>
              <div>
                <dt className="texto-suave text-xs">Dónde</dt>
                <dd className="mt-0.5 text-sm font-medium">
                  {plan.lugarNombre}
                </dd>
                <dd className="texto-suave text-xs">
                  A {formatoDistancia(km)} de ti
                  {km < 3 && ` · ${minutosCaminando(km)} min caminando`}
                </dd>
              </div>
            </dl>

            {requisitos.length > 0 && (
              <div className="mt-5 rounded-xl bg-[var(--fondo)] p-4">
                <p className="text-xs font-semibold">
                  🔒 Requisitos de asistencia
                </p>
                <ul className="texto-suave mt-2 space-y-1 text-sm">
                  {requisitos.map((r) => (
                    <li key={r}>· {r}</li>
                  ))}
                </ul>
              </div>
            )}
          </article>

          <div className="superficie h-72 overflow-hidden rounded-2xl">
            <MapaPlanes
              planes={[plan]}
              origen={posicion}
              seleccionado={plan.id}
              onSeleccionar={() => {}}
            />
          </div>

          {inscrito ? (
            <Chat planId={plan.id} />
          ) : (
            <div className="superficie rounded-2xl p-8 text-center">
              <p className="text-2xl">💬</p>
              <p className="mt-2 font-medium">El chat es solo para asistentes</p>
              <p className="texto-suave mx-auto mt-1 max-w-sm text-sm">
                Nadie ve tu número de teléfono. Al unirte se te abre el chat
                interno del plan y puedes salirte cuando quieras.
              </p>
            </div>
          )}
        </div>

        {/* Panel lateral de asistencia */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="superficie rounded-2xl p-5">
            <div className="flex items-baseline justify-between">
              <p className="text-sm font-semibold">Aforo</p>
              <p className="texto-suave text-sm">
                {asistentes.length} / {plan.cupoMax}
              </p>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--fondo)]">
              <div
                className={`h-full rounded-full transition-all ${
                  lleno ? "bg-red-500" : "bg-uni-500"
                }`}
                style={{ width: `${porcentaje}%` }}
              />
            </div>

            <button
              onClick={unirse}
              disabled={!!bloqueo || (!inscrito && lleno)}
              className={`mt-4 w-full rounded-xl px-4 py-3 font-semibold transition active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-50 ${
                inscrito
                  ? "border border-[var(--borde)] bg-[var(--fondo)]"
                  : "bg-uni-700 text-white hover:bg-uni-600"
              }`}
            >
              {inscrito
                ? "Cancelar mi asistencia"
                : lleno
                  ? "Cupo lleno"
                  : "Unirme al plan"}
            </button>

            {(aviso || bloqueo) && !inscrito && (
              <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
                {aviso ?? bloqueo}
              </p>
            )}
          </div>

          <div className="superficie rounded-2xl p-5">
            <p className="text-sm font-semibold">
              Quiénes van ({asistentes.length})
            </p>
            <ul className="mt-3 space-y-3">
              {asistentes.map((p) => (
                <li key={p.id} className="flex items-center gap-3">
                  <Avatar perfil={p} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {p.nombre}
                      {p.id === plan.anfitrionId && (
                        <span className="texto-suave ml-1 text-xs">
                          · anfitrión
                        </span>
                      )}
                    </p>
                    <p className="texto-suave truncate text-xs">
                      {p.carrera} · {p.semestre}°
                    </p>
                  </div>
                </li>
              ))}
              {asistentes.length === 0 && (
                <li className="texto-suave text-sm">
                  Nadie se ha unido todavía. Sé el primero.
                </li>
              )}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
