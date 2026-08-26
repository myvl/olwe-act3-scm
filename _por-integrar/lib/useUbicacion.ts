"use client";

import { useEffect, useState } from "react";
import { CAMPUS_UNISON } from "./geo";

export type Coordenada = { lat: number; lng: number };

/**
 * Ubicación del usuario. Pide permiso al navegador y, si lo niega o falla,
 * usa el centro del campus como referencia para no dejar la UI sin distancias.
 */
export function useUbicacion() {
  const [posicion, setPosicion] = useState<Coordenada>(CAMPUS_UNISON);
  const [esReal, setEsReal] = useState(false);
  const [estado, setEstado] = useState<"pidiendo" | "ok" | "denegado">(
    "pidiendo",
  );

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setEstado("denegado");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosicion({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setEsReal(true);
        setEstado("ok");
      },
      () => setEstado("denegado"),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300_000 },
    );
  }, []);

  return { posicion, esReal, estado };
}
