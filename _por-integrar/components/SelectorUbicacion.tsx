"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import { CAMPUS_UNISON } from "@/lib/geo";
import type { Coordenada } from "@/lib/useUbicacion";

const pin = L.divIcon({
  className: "",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  html: `<div style="
    width:30px;height:30px;border-radius:50% 50% 50% 0;
    transform:rotate(-45deg);
    background:#143567;border:2.5px solid #fff;
    box-shadow:0 2px 6px rgba(0,0,0,.35);
  "></div>`,
});

function CapturarClic({ onElegir }: { onElegir: (c: Coordenada) => void }) {
  useMapEvents({
    click(e) {
      onElegir({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export default function SelectorUbicacion({
  valor,
  onElegir,
}: {
  valor: Coordenada;
  onElegir: (c: Coordenada) => void;
}) {
  return (
    <MapContainer
      center={[CAMPUS_UNISON.lat, CAMPUS_UNISON.lng]}
      zoom={15}
      scrollWheelZoom
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <CapturarClic onElegir={onElegir} />
      <Marker position={[valor.lat, valor.lng]} icon={pin} />
    </MapContainer>
  );
}
