"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { DOMINIO_PERMITIDO, esCorreoInstitucional } from "@/lib/supabase";
import { PERFILES } from "@/lib/seed";

const CARRERAS = [
  "Ingeniería en Sistemas de Información",
  "Medicina",
  "Derecho",
  "Psicología",
  "Artes Escénicas",
  "Ingeniería Civil",
  "Contaduría Pública",
  "Ciencias de la Comunicación",
];

export default function Login() {
  const router = useRouter();
  const { usuario, listo, iniciarSesion, registrar, estado } = useStore();

  const [correo, setCorreo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [paso, setPaso] = useState<"correo" | "perfil">("correo");
  const [nombre, setNombre] = useState("");
  const [carrera, setCarrera] = useState(CARRERAS[0]);
  const [semestre, setSemestre] = useState(1);
  const [foraneo, setForaneo] = useState(false);
  const [ciudadOrigen, setCiudadOrigen] = useState("Hermosillo, Son.");

  // Si ya hay sesión guardada, saltamos directo a la app.
  useEffect(() => {
    if (listo && usuario) router.replace("/planes");
  }, [listo, usuario, router]);

  function validarCorreo(e: React.FormEvent) {
    e.preventDefault();
    const limpio = correo.trim().toLowerCase();

    if (!esCorreoInstitucional(limpio)) {
      setError(
        `Solo se permiten correos @${DOMINIO_PERMITIDO}. Este es un espacio cerrado para estudiantes activos.`,
      );
      return;
    }

    const existente = estado.perfiles.find((p) => p.correo === limpio);
    if (existente) {
      iniciarSesion(existente.id);
      router.push("/planes");
      return;
    }

    setError(null);
    setPaso("perfil");
  }

  function completarRegistro(e: React.FormEvent) {
    e.preventDefault();
    const limpio = correo.trim().toLowerCase();
    const local = limpio.split("@")[0];
    registrar({
      correo: limpio,
      expediente: local.replace(/\D/g, "") || local,
      nombre: nombre.trim() || "Estudiante UNISON",
      carrera,
      semestre,
      foraneo,
      ciudadOrigen,
      avatar: "🦉",
      intereses: [],
      bio: "",
    });
    router.push("/planes");
  }

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      {/* Columna de presentación */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-uni-800 p-12 text-white lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 -right-24 h-96 w-96 rounded-full bg-uni-600/60 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-oro-400/20 blur-3xl"
        />

        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-oro-400 text-2xl">
            🦉
          </span>
          <div>
            <p className="text-lg font-semibold">Plan Búho</p>
            <p className="text-sm text-uni-200">Universidad de Sonora</p>
          </div>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-4xl leading-tight font-bold text-balance">
            Nadie debería pasar su primer semestre solo.
          </h1>
          <p className="mt-5 text-uni-100">
            Publica un plan, encuéntralo en el mapa del campus y conoce gente que
            comparte tus intereses. Sin dar tu teléfono y sin desconocidos: solo
            estudiantes verificados de la UNISON.
          </p>

          <dl className="mt-10 grid grid-cols-3 gap-4 text-center">
            {[
              ["Solo @unison.mx", "Acceso verificado"],
              ["Mapa en vivo", "Distancia real"],
              ["Chat interno", "Sin dar tu número"],
            ].map(([titulo, sub]) => (
              <div
                key={titulo}
                className="rounded-xl bg-white/10 p-3 backdrop-blur-sm"
              >
                <dt className="text-sm font-semibold">{titulo}</dt>
                <dd className="mt-0.5 text-xs text-uni-200">{sub}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="relative text-xs text-uni-300">
          Prototipo académico · Ingeniería de Software
        </p>
      </section>

      {/* Columna de acceso */}
      <section className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-uni-700 text-2xl">
              🦉
            </span>
            <div>
              <p className="text-lg font-semibold">Plan Búho</p>
              <p className="texto-suave text-sm">Universidad de Sonora</p>
            </div>
          </div>

          {paso === "correo" ? (
            <form onSubmit={validarCorreo} className="aparecer">
              <h2 className="text-2xl font-bold">Entra con tu correo UNISON</h2>
              <p className="texto-suave mt-2 text-sm">
                Verificamos que seas estudiante activo. Tu expediente y tu
                programa se completan solos.
              </p>

              <label htmlFor="correo" className="mt-8 block text-sm font-medium">
                Correo institucional
              </label>
              <input
                id="correo"
                type="email"
                required
                autoComplete="email"
                value={correo}
                onChange={(e) => {
                  setCorreo(e.target.value);
                  setError(null);
                }}
                placeholder={`a219203344@${DOMINIO_PERMITIDO}`}
                className="superficie mt-2 w-full rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-uni-400"
              />

              {error && (
                <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-6 w-full rounded-xl bg-uni-700 px-4 py-3 font-semibold text-white transition hover:bg-uni-600 active:scale-[.99]"
              >
                Continuar
              </button>

              <div className="my-8 flex items-center gap-3">
                <span className="h-px flex-1 bg-[var(--borde)]" />
                <span className="texto-suave text-xs">
                  o entra como usuario de prueba
                </span>
                <span className="h-px flex-1 bg-[var(--borde)]" />
              </div>

              <ul className="space-y-2">
                {PERFILES.slice(0, 3).map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => {
                        iniciarSesion(p.id);
                        router.push("/planes");
                      }}
                      className="superficie flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:border-uni-400"
                    >
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-uni-100 text-lg dark:bg-uni-800">
                        {p.avatar}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">
                          {p.nombre}
                        </span>
                        <span className="texto-suave block truncate text-xs">
                          {p.carrera} · {p.semestre}°
                          {p.foraneo ? " · foránea/o" : ""}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </form>
          ) : (
            <form onSubmit={completarRegistro} className="aparecer">
              <button
                type="button"
                onClick={() => setPaso("correo")}
                className="texto-suave mb-4 text-sm hover:underline"
              >
                ← Cambiar correo
              </button>

              <h2 className="text-2xl font-bold">Completa tu perfil</h2>
              <p className="texto-suave mt-2 text-sm">
                Detectamos el expediente{" "}
                <strong className="font-mono">
                  {correo.split("@")[0].replace(/\D/g, "") || "—"}
                </strong>{" "}
                en {correo.trim().toLowerCase()}.
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <label htmlFor="nombre" className="block text-sm font-medium">
                    Nombre completo
                  </label>
                  <input
                    id="nombre"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="superficie mt-2 w-full rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-uni-400"
                  />
                </div>

                <div>
                  <label htmlFor="carrera" className="block text-sm font-medium">
                    Programa educativo
                  </label>
                  <select
                    id="carrera"
                    value={carrera}
                    onChange={(e) => setCarrera(e.target.value)}
                    className="superficie mt-2 w-full rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-uni-400"
                  >
                    {CARRERAS.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="semestre"
                      className="block text-sm font-medium"
                    >
                      Semestre
                    </label>
                    <input
                      id="semestre"
                      type="number"
                      min={1}
                      max={12}
                      value={semestre}
                      onChange={(e) => setSemestre(Number(e.target.value))}
                      className="superficie mt-2 w-full rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-uni-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="ciudad" className="block text-sm font-medium">
                      Ciudad de origen
                    </label>
                    <input
                      id="ciudad"
                      value={ciudadOrigen}
                      onChange={(e) => setCiudadOrigen(e.target.value)}
                      className="superficie mt-2 w-full rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-uni-400"
                    />
                  </div>
                </div>

                <label className="superficie flex cursor-pointer items-start gap-3 rounded-xl p-3">
                  <input
                    type="checkbox"
                    checked={foraneo}
                    onChange={(e) => setForaneo(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-uni-600"
                  />
                  <span className="text-sm">
                    Soy estudiante foráneo
                    <span className="texto-suave block text-xs">
                      Te mostraremos primero los planes de bienvenida e
                      integración.
                    </span>
                  </span>
                </label>
              </div>

              <button
                type="submit"
                className="mt-6 w-full rounded-xl bg-uni-700 px-4 py-3 font-semibold text-white transition hover:bg-uni-600 active:scale-[.99]"
              >
                Crear mi cuenta
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
