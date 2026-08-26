# Código en espera de integración

Esta carpeta guarda los módulos ya desarrollados que **todavía no corresponden
al avance entregado**. No forma parte de la compilación: está excluida en
`tsconfig.json`, y Next.js solo enruta lo que vive dentro de `src/app`, así que
nada de aquí se ejecuta ni aparece en la aplicación.

El avance actual del proyecto es únicamente el **módulo de autenticación**
(`src/app/page.tsx` y `src/lib/auth.ts`).

> Respaldo adicional: el prototipo completo también está íntegro en la rama de
> git `prototipo-completo`. Recuperarlo entero es `git checkout prototipo-completo`.

---

## Qué contiene

| Carpeta | Contenido |
| --- | --- |
| `app/page.tsx` | Login con el diseño completo (dos columnas, registro en dos pasos) |
| `app/layout.tsx` | Layout raíz con el proveedor de estado global |
| `app/globals.css` | Paleta institucional, tema claro/oscuro y utilidades |
| `app/(app)/` | Zona autenticada: feed, mapa, detalle, creación y perfil |
| `components/` | Avatar, ChipCategoria, TarjetaPlan, Chat y los dos mapas |
| `lib/` | Modelo de datos, estado global, geolocalización y formato |

---

## Cómo reintegrar por etapas

El orden importa: cada módulo depende de los anteriores.

### Etapa 1 — Modelo de datos y estado

```bash
mv _por-integrar/lib/types.ts       src/lib/
mv _por-integrar/lib/seed.ts        src/lib/
mv _por-integrar/lib/store.tsx      src/lib/
mv _por-integrar/lib/formato.ts     src/lib/
mv _por-integrar/lib/supabase.ts    src/lib/
```

Después hay que restaurar `app/layout.tsx` y `app/globals.css`, porque el resto
de las pantallas usan el proveedor de estado y las clases de Tailwind:

```bash
mv _por-integrar/app/layout.tsx  src/app/layout.tsx
mv _por-integrar/app/globals.css src/app/globals.css
```

### Etapa 2 — Componentes visuales

```bash
mv _por-integrar/components/Avatar.tsx        src/components/
mv _por-integrar/components/ChipCategoria.tsx src/components/
mv _por-integrar/components/TarjetaPlan.tsx   src/components/
```

### Etapa 3 — Feed y zona autenticada

```bash
mv "_por-integrar/app/(app)"  "src/app/(app)"
mv _por-integrar/app/page.tsx src/app/page.tsx   # login completo
```

### Etapa 4 — Geolocalización y mapas

```bash
mv _por-integrar/lib/geo.ts                      src/lib/
mv _por-integrar/lib/useUbicacion.ts             src/lib/
mv _por-integrar/components/MapaPlanes.tsx       src/components/
mv _por-integrar/components/SelectorUbicacion.tsx src/components/
```

### Etapa 5 — Chat

```bash
mv _por-integrar/components/Chat.tsx src/components/
```

---

## Al terminar

Cuando la carpeta quede vacía, quita la exclusión de `tsconfig.json`:

```json
"exclude": ["node_modules"]
```

y verifica que todo compile:

```bash
npm run build
```

---

## Dependencias

`package.json` conserva `leaflet`, `react-leaflet`, `tailwindcss` y
`@supabase/supabase-js` aunque el avance actual no las use. Están ahí para que
reintegrar un módulo sea solo mover archivos, sin reinstalar nada.
