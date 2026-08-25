"use client";

import Link from "next/link";
import Avatar from "./Avatar";
import ChipCategoria from "./ChipCategoria";
import { fechaCorta, duracionTexto } from "@/lib/formato";
import { distanciaKm, formatoDistancia, minutosCaminando } from "@/lib/geo";
import { useStore } from "@/lib/store";
import type { Plan } from "@/lib/types";
import type { Coordenada } from "@/lib/useUbicacion";

export default function TarjetaPlan({
  plan,
  origen,
}: {
  plan: Plan;
  origen: Coordenada;
}) {
  const { perfilPorId, asistentesDe, vaAsistir, motivoBloqueo } = useStore();

  const anfitrion = perfilPorId(plan.anfitrionId);
  const asistentes = asistentesDe(plan.id);
  const ocupado = asistentes.length;
  const porcentaje = Math.min(100, (ocupado / plan.cupoMax) * 100);
  const lleno = ocupado >= plan.cupoMax;
  const km = distanciaKm(origen, plan);
  const bloqueo = motivoBloqueo(plan);
  const inscrito = vaAsistir(plan.id);

  return (
    <Link
      href={`/planes/${plan.id}`}
      className="superficie group flex flex-col rounded-2xl p-4 transition hover:border-uni-400 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <ChipCategoria categoria={plan.categoria} />
        {inscrito && (
          <span className="rounded-full bg-green-500/15 px-2 py-0.5 text-xs font-medium text-green-700 dark:text-green-400">
            Vas a ir
          </span>
        )}
        {!inscrito && bloqueo && (
          <span
            title={bloqueo}
            className="rounded-full bg-[var(--fondo)] px-2 py-0.5 text-xs texto-suave"
          >
            🔒 Requisitos
          </span>
        )}
      </div>

      <h3 className="mt-3 leading-snug font-semibold text-pretty group-hover:text-uni-600 dark:group-hover:text-uni-200">
        {plan.titulo}
      </h3>

      <dl className="texto-suave mt-3 space-y-1.5 text-sm">
        <div className="flex items-center gap-2">
          <span aria-hidden>🕒</span>
          <dd>
            {fechaCorta(plan.inicio)} · {duracionTexto(plan.duracionMin)}
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <span aria-hidden>📍</span>
          <dd className="truncate">
            {plan.lugarNombre}
            <span className="ml-1 whitespace-nowrap">
              · {formatoDistancia(km)}
              {km < 3 && ` (${minutosCaminando(km)} min a pie)`}
            </span>
          </dd>
        </div>
      </dl>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="texto-suave">
            {ocupado} / {plan.cupoMax} lugares
          </span>
          {lleno ? (
            <span className="font-medium text-red-600 dark:text-red-400">
              Cupo lleno
            </span>
          ) : (
            <span className="texto-suave">
              {plan.cupoMax - ocupado} disponibles
            </span>
          )}
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--fondo)]">
          <div
            className={`h-full rounded-full transition-all ${
              lleno ? "bg-red-500" : "bg-uni-500"
            }`}
            style={{ width: `${porcentaje}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-[var(--borde)] pt-3">
        {anfitrion && <Avatar perfil={anfitrion} size="sm" />}
        <span className="texto-suave min-w-0 truncate text-xs">
          Organiza <strong className="font-medium">{anfitrion?.nombre}</strong>
        </span>
        <div className="ml-auto flex -space-x-2">
          {asistentes.slice(0, 3).map((p) => (
            <span
              key={p.id}
              title={p.nombre}
              className="grid h-6 w-6 place-items-center rounded-full bg-[var(--fondo)] text-xs ring-2 ring-[var(--superficie)]"
            >
              {p.avatar}
            </span>
          ))}
          {asistentes.length > 3 && (
            <span className="texto-suave grid h-6 w-6 place-items-center rounded-full bg-[var(--fondo)] text-[10px] ring-2 ring-[var(--superficie)]">
              +{asistentes.length - 3}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
