/** Centro del campus principal de la Universidad de Sonora, Hermosillo. */
export const CAMPUS_UNISON = { lat: 29.0827, lng: -110.96 };

/** Distancia en kilómetros entre dos coordenadas (fórmula de Haversine). */
export function distanciaKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function rad(grados: number) {
  return (grados * Math.PI) / 180;
}

export function formatoDistancia(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

/** Minutos caminando, asumiendo 4.5 km/h. */
export function minutosCaminando(km: number): number {
  return Math.max(1, Math.round((km / 4.5) * 60));
}
