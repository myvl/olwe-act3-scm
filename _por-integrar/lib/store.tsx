"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ASISTENCIAS, MENSAJES, PERFILES, PLANES } from "./seed";
import type { Asistencia, EstadoApp, Mensaje, Perfil, Plan } from "./types";

const CLAVE = "plan-buho:estado:v1";

function estadoInicial(): EstadoApp {
  return {
    perfiles: PERFILES,
    planes: PLANES,
    asistencias: ASISTENCIAS,
    mensajes: MENSAJES,
    sesionId: null,
  };
}

type Ctx = {
  listo: boolean;
  estado: EstadoApp;
  usuario: Perfil | null;
  iniciarSesion: (perfilId: string) => void;
  cerrarSesion: () => void;
  registrar: (datos: Omit<Perfil, "id">) => Perfil;
  perfilPorId: (id: string) => Perfil | undefined;
  planPorId: (id: string) => Plan | undefined;
  asistentesDe: (planId: string) => Perfil[];
  vaAsistir: (planId: string) => boolean;
  alternarAsistencia: (planId: string) => void;
  crearPlan: (datos: Omit<Plan, "id" | "anfitrionId" | "creadoEn">) => Plan;
  mensajesDe: (planId: string) => Mensaje[];
  enviarMensaje: (planId: string, texto: string) => void;
  /** Razón por la que el usuario no cumple los requisitos, o null si sí cumple. */
  motivoBloqueo: (plan: Plan) => string | null;
  reiniciarDemo: () => void;
};

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoApp>(estadoInicial);
  const [listo, setListo] = useState(false);

  // Hidratamos desde localStorage después del montaje para no romper el SSR.
  useEffect(() => {
    try {
      const guardado = window.localStorage.getItem(CLAVE);
      if (guardado) setEstado(JSON.parse(guardado) as EstadoApp);
    } catch {
      // Si el JSON quedó corrupto, arrancamos limpio.
    }
    setListo(true);
  }, []);

  useEffect(() => {
    if (!listo) return;
    try {
      window.localStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch {
      // Sin almacenamiento (modo privado): la demo sigue en memoria.
    }
  }, [estado, listo]);

  const usuario = useMemo(
    () => estado.perfiles.find((p) => p.id === estado.sesionId) ?? null,
    [estado.perfiles, estado.sesionId],
  );

  const iniciarSesion = useCallback((perfilId: string) => {
    setEstado((e) => ({ ...e, sesionId: perfilId }));
  }, []);

  const cerrarSesion = useCallback(() => {
    setEstado((e) => ({ ...e, sesionId: null }));
  }, []);

  const registrar = useCallback((datos: Omit<Perfil, "id">) => {
    const nuevo: Perfil = { ...datos, id: `u${Date.now()}` };
    setEstado((e) => ({
      ...e,
      perfiles: [...e.perfiles, nuevo],
      sesionId: nuevo.id,
    }));
    return nuevo;
  }, []);

  const perfilPorId = useCallback(
    (id: string) => estado.perfiles.find((p) => p.id === id),
    [estado.perfiles],
  );

  const planPorId = useCallback(
    (id: string) => estado.planes.find((p) => p.id === id),
    [estado.planes],
  );

  const asistentesDe = useCallback(
    (planId: string) =>
      estado.asistencias
        .filter((a) => a.planId === planId)
        .map((a) => estado.perfiles.find((p) => p.id === a.perfilId))
        .filter((p): p is Perfil => Boolean(p)),
    [estado.asistencias, estado.perfiles],
  );

  const vaAsistir = useCallback(
    (planId: string) =>
      estado.asistencias.some(
        (a) => a.planId === planId && a.perfilId === estado.sesionId,
      ),
    [estado.asistencias, estado.sesionId],
  );

  const alternarAsistencia = useCallback((planId: string) => {
    setEstado((e) => {
      if (!e.sesionId) return e;
      const yaVa = e.asistencias.some(
        (a) => a.planId === planId && a.perfilId === e.sesionId,
      );
      return {
        ...e,
        asistencias: yaVa
          ? e.asistencias.filter(
              (a) => !(a.planId === planId && a.perfilId === e.sesionId),
            )
          : [
              ...e.asistencias,
              {
                planId,
                perfilId: e.sesionId,
                creadoEn: new Date().toISOString(),
              },
            ],
      };
    });
  }, []);

  const crearPlan = useCallback(
    (datos: Omit<Plan, "id" | "anfitrionId" | "creadoEn">) => {
      const id = `p${Date.now()}`;
      let creado!: Plan;
      setEstado((e) => {
        creado = {
          ...datos,
          id,
          anfitrionId: e.sesionId ?? "u1",
          creadoEn: new Date().toISOString(),
        };
        return {
          ...e,
          planes: [creado, ...e.planes],
          // El anfitrión cuenta como asistente desde el minuto uno.
          asistencias: [
            ...e.asistencias,
            {
              planId: id,
              perfilId: creado.anfitrionId,
              creadoEn: creado.creadoEn,
            },
          ],
        };
      });
      return creado;
    },
    [],
  );

  const mensajesDe = useCallback(
    (planId: string) =>
      estado.mensajes
        .filter((m) => m.planId === planId)
        .sort((a, b) => a.creadoEn.localeCompare(b.creadoEn)),
    [estado.mensajes],
  );

  const enviarMensaje = useCallback((planId: string, texto: string) => {
    const limpio = texto.trim();
    if (!limpio) return;
    setEstado((e) => {
      if (!e.sesionId) return e;
      const nuevo: Mensaje = {
        id: `m${Date.now()}`,
        planId,
        perfilId: e.sesionId,
        texto: limpio,
        creadoEn: new Date().toISOString(),
      };
      return { ...e, mensajes: [...e.mensajes, nuevo] };
    });
  }, []);

  const motivoBloqueo = useCallback(
    (plan: Plan): string | null => {
      if (!usuario) return "Inicia sesión para unirte.";
      const r = plan.requisitos;
      if (r.semestreMin && usuario.semestre < r.semestreMin) {
        return `Este plan pide ${r.semestreMin}° semestre o superior.`;
      }
      if (r.carreras?.length && !r.carreras.includes(usuario.carrera)) {
        return `Reservado para: ${r.carreras.join(", ")}.`;
      }
      if (r.soloForaneos && !usuario.foraneo) {
        return "Este plan es exclusivo para estudiantes foráneos.";
      }
      return null;
    },
    [usuario],
  );

  const reiniciarDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(CLAVE);
    } catch {
      // Ignorado a propósito.
    }
    setEstado(estadoInicial());
  }, []);

  const valor: Ctx = {
    listo,
    estado,
    usuario,
    iniciarSesion,
    cerrarSesion,
    registrar,
    perfilPorId,
    planPorId,
    asistentesDe,
    vaAsistir,
    alternarAsistencia,
    crearPlan,
    mensajesDe,
    enviarMensaje,
    motivoBloqueo,
    reiniciarDemo,
  };

  return (
    <StoreContext.Provider value={valor}>{children}</StoreContext.Provider>
  );
}

export function useStore(): Ctx {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore debe usarse dentro de <StoreProvider>");
  return ctx;
}
