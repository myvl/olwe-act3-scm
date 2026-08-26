"use client";

import Link from "next/link";
import { useMemo } from "react";
import ChipCategoria from "@/components/ChipCategoria";
import { fechaCorta } from "@/lib/formato";
import { useStore } from "@/lib/store";

export default function Perfil() {
  const { usuario, estado, reiniciarDemo } = useStore();

  const { agenda, organizados } = useMemo(() => {
    if (!usuario) return { agenda: [], organizados: [] };
    const idsInscritos = new Set(
      estado.asistencias
        .filter((a) => a.perfilId === usuario.id)
        .map((a) => a.planId),
    );
    return {
      agenda: estado.planes
        .filter((p) => idsInscritos.has(p.id))
        .sort((a, b) => a.inicio.localeCompare(b.inicio)),
      organizados: estado.planes.filter((p) => p.anfitrionId === usuario.id),
    };
  }, [usuario, estado.asistencias, estado.planes]);

  if (!usuario) return null;

  return (
    <>
      <section className="superficie rounded-2xl p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <span className="grid h-20 w-20 place-items-center rounded-2xl bg-uni-100 text-4xl dark:bg-uni-800">
            {usuario.avatar}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold">{usuario.nombre}</h1>
            <p className="texto-suave text-sm">
              {usuario.carrera} · {usuario.semestre}° semestre
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-green-500/15 px-2.5 py-0.5 font-medium text-green-700 dark:text-green-400">
                ✓ Correo institucional verificado
              </span>
              <span className="texto-suave rounded-full bg-[var(--fondo)] px-2.5 py-0.5 font-mono">
                Exp. {usuario.expediente}
              </span>
              {usuario.foraneo && (
                <span className="rounded-full bg-oro-400/20 px-2.5 py-0.5 font-medium text-oro-500">
                  Foráneo · {usuario.ciudadOrigen}
                </span>
              )}
            </div>
          </div>
        </div>

        {usuario.bio && <p className="mt-5 text-sm">{usuario.bio}</p>}

        {usuario.intereses.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {usuario.intereses.map((i) => (
              <span
                key={i}
                className="texto-suave rounded-full bg-[var(--fondo)] px-2.5 py-1 text-xs"
              >
                {i}
              </span>
            ))}
          </div>
        )}

        <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-[var(--borde)] pt-5 text-center">
          <div>
            <dt className="texto-suave text-xs">En mi agenda</dt>
            <dd className="text-xl font-bold">{agenda.length}</dd>
          </div>
          <div>
            <dt className="texto-suave text-xs">Organizados</dt>
            <dd className="text-xl font-bold">{organizados.length}</dd>
          </div>
          <div>
            <dt className="texto-suave text-xs">Correo</dt>
            <dd className="truncate text-xs font-medium">{usuario.correo}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-lg font-semibold">Mi agenda</h2>
        {agenda.length === 0 ? (
          <div className="superficie rounded-2xl p-8 text-center">
            <p className="texto-suave text-sm">
              No te has unido a ningún plan todavía.
            </p>
            <Link
              href="/planes"
              className="mt-4 inline-block rounded-xl bg-uni-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-uni-600"
            >
              Explorar planes
            </Link>
          </div>
        ) : (
          <ul className="space-y-2">
            {agenda.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/planes/${p.id}`}
                  className="superficie flex items-center gap-3 rounded-xl p-3.5 transition hover:border-uni-400"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <ChipCategoria categoria={p.categoria} />
                      {p.anfitrionId === usuario.id && (
                        <span className="texto-suave text-xs">· anfitrión</span>
                      )}
                    </div>
                    <p className="mt-1.5 truncate text-sm font-medium">
                      {p.titulo}
                    </p>
                    <p className="texto-suave truncate text-xs">
                      {fechaCorta(p.inicio)} · {p.lugarNombre}
                    </p>
                  </div>
                  <span className="texto-suave">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="superficie mt-6 rounded-2xl p-5">
        <h2 className="text-sm font-semibold">Privacidad</h2>
        <ul className="texto-suave mt-3 space-y-2 text-sm">
          <li>· Tu teléfono nunca se comparte: la comunicación es interna.</li>
          <li>
            · Solo estudiantes con correo institucional activo ven tus planes.
          </li>
          <li>· Puedes salir de un plan en cualquier momento.</li>
        </ul>
        <button
          onClick={reiniciarDemo}
          className="texto-suave mt-4 rounded-lg border border-[var(--borde)] px-3 py-1.5 text-xs hover:bg-[var(--fondo)]"
        >
          Reiniciar datos de la demostración
        </button>
      </section>
    </>
  );
}
