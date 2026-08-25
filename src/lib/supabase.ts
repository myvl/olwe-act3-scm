import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Mientras no existan credenciales, la app corre en MODO DEMO: el estado vive
 * en `src/lib/store.tsx` (memoria + localStorage). Al llenar .env.local, este
 * cliente queda listo para reemplazar esa capa contra el esquema real
 * (ver supabase/schema.sql).
 */
export const MODO_DEMO = !url || !anonKey;

export const supabase: SupabaseClient | null = MODO_DEMO
  ? null
  : createClient(url!, anonKey!);

export const DOMINIO_PERMITIDO =
  process.env.NEXT_PUBLIC_DOMINIO_PERMITIDO ?? "unison.mx";

export function esCorreoInstitucional(correo: string): boolean {
  return correo.trim().toLowerCase().endsWith(`@${DOMINIO_PERMITIDO}`);
}
