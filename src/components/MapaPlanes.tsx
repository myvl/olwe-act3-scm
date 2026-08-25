"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { fechaCorta } from "@/lib/formato";
import { distanciaKm, formatoDistancia } from "@/lib/geo";
import { COLOR_CATEGORIA, type Plan } from "@/lib/types";
import type { Coordenada } from "@/lib/useUbicacion";

/**
 * Usamos divIcon (HTML plano) en vez de los PNG por defecto de Leaflet: evita
 * el problema clásico de rutas rotas al empaquetar y nos deja colorear el pin
 * según la categoría del plan.
 */
function pinPlan(plan: Plan, activo: boolean) {
  const color = COLOR_CATEGORIA[plan.categoria];
  return L.divIcon({
    className: "",
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -28],
    html: `
      <div style="
        width:30px;height:30px;border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        background:${color};
        border:2.5px solid #fff;
        box-shadow:0 2px 6px rgba(0,0,0,.35);
        ${activo ? "outline:3px solid " + color + "55;outline-offset:2px;" : ""}
      "></div>`,
  });
}

const pinUsuario = L.divIcon({
  className: "",
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  html: `<div style="
    width:18px;height:18px;border-radius:50%;
    background:#2563eb;border:3px solid #fff;
    box-shadow:0 0 0 4px rgba(37,99,235,.25);
  "></div>`,
});

/** Recentra el mapa cuando cambia el plan seleccionado desde la lista. */
function Recentrar({ objetivo }: { objetivo: Coordenada | null }) {
  const map = useMap();
  useEffect(() => {
    if (objetivo) map.flyTo([objetivo.lat, objetivo.lng], 16, { duration: 0.6 });
  }, [objetivo, map]);
  return null;
}

export default function MapaPlanes({
  planes,
  origen,
  seleccionado,
  onSeleccionar,
}: {
  planes: Plan[];
  origen: Coordenada;
  seleccionado: string | null;
  onSeleccionar: (id: string) => void;
}) {
  const objetivo = planes.find((p) => p.id === seleccionado) ?? null;

  return (
    <MapContainer
      center={[origen.lat, origen.lng]}
      zoom={14}
      scrollWheelZoom
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <Recentrar objetivo={objetivo} />

      {/* Radio de referencia de 1 km alrededor del usuario */}
      <Circle
        center={[origen.lat, origen.lng]}
        radius={1000}
        pathOptions={{ color: "#2563eb", weight: 1, fillOpacity: 0.05 }}
      />
      <Marker position={[origen.lat, origen.lng]} icon={pinUsuario}>
        <Popup>Estás aquí</Popup>
      </Marker>

      {planes.map((plan) => (
        <Marker
          key={plan.id}
          position={[plan.lat, plan.lng]}
          icon={pinPlan(plan, plan.id === seleccionado)}
          eventHandlers={{ click: () => onSeleccionar(plan.id) }}
        >
          <Popup>
            <strong className="block text-sm">{plan.titulo}</strong>
            <span className="block text-xs opacity-70">
              {plan.lugarNombre} · {formatoDistancia(distanciaKm(origen, plan))}
            </span>
            <span className="block text-xs opacity-70">
              {fechaCorta(plan.inicio)}
            </span>
            <a
              href={`/planes/${plan.id}`}
              className="mt-1.5 inline-block text-xs font-semibold text-uni-600 underline"
            >
              Ver plan →
            </a>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
