export type Categoria =
  | "Académico"
  | "Deportivo"
  | "Cultural"
  | "Social"
  | "Voluntariado"
  | "Gaming";

export const CATEGORIAS: Categoria[] = [
  "Académico",
  "Deportivo",
  "Cultural",
  "Social",
  "Voluntariado",
  "Gaming",
];

/** Colores por categoría (se usan en chips y pines del mapa). */
export const COLOR_CATEGORIA: Record<Categoria, string> = {
  "Académico": "#2563eb",
  "Deportivo": "#16a34a",
  "Cultural": "#c026d3",
  "Social": "#ea580c",
  "Voluntariado": "#0d9488",
  "Gaming": "#7c3aed",
};

export type Perfil = {
  id: string;
  correo: string;
  expediente: string;
  nombre: string;
  carrera: string;
  semestre: number;
  foraneo: boolean;
  ciudadOrigen: string;
  avatar: string;
  intereses: string[];
  bio: string;
};

/** Filtros de asistencia que el anfitrión define al publicar el plan. */
export type Requisitos = {
  semestreMin?: number;
  carreras?: string[];
  soloForaneos?: boolean;
};

export type Plan = {
  id: string;
  titulo: string;
  descripcion: string;
  categoria: Categoria;
  anfitrionId: string;
  inicio: string; // ISO
  duracionMin: number;
  lugarNombre: string;
  lat: number;
  lng: number;
  cupoMax: number;
  requisitos: Requisitos;
  creadoEn: string;
};

export type Asistencia = {
  planId: string;
  perfilId: string;
  creadoEn: string;
};

export type Mensaje = {
  id: string;
  planId: string;
  perfilId: string;
  texto: string;
  creadoEn: string;
};

export type EstadoApp = {
  perfiles: Perfil[];
  planes: Plan[];
  asistencias: Asistencia[];
  mensajes: Mensaje[];
  sesionId: string | null;
};
