# 🦉 Plan Búho

Plataforma web y móvil para la comunidad estudiantil de la **Universidad de Sonora**.
Centraliza la creación, gestión y descubrimiento de planes extracurriculares,
académicos y sociales dentro de un ecosistema cerrado y verificado.

> **Estado: prototipo funcional (~15% del sistema).** Primera muestra navegable
> para presentar el proyecto. La lógica de negocio y las pantallas principales ya
> funcionan; el backend real (Supabase) está diseñado y documentado pero todavía
> no conectado.

---

## El problema que ataca

| Problema del documento | Cómo lo aborda el prototipo |
| --- | --- |
| Aislamiento social y dificultad para hacer amigos | Feed de planes por interés, cupo visible y perfiles con carrera/semestre |
| Barrera de los estudiantes foráneos | Bandera `foráneo` en el perfil y planes exclusivos de bienvenida |
| Falta de privacidad y seguridad | Acceso solo con correo `@unison.mx`; chat interno sin exponer teléfonos |
| Desorganización logística | Mapa interactivo, distancia real, minutos a pie y control de aforo |

---

## Qué se puede demostrar hoy

1. **Autenticación y perfilado automático** — valida el dominio `@unison.mx`,
   extrae el expediente del correo y completa el perfil académico.
   Incluye tres cuentas de prueba para entrar de inmediato.
2. **Feed de planes** — búsqueda por texto, filtro por categoría, orden por
   proximidad / fecha / lugares disponibles y filtro "solo los que puedo unirme".
3. **Mapa interactivo** — Leaflet + OpenStreetMap con pines por categoría, radio
   de 1 km, lista lateral sincronizada con el mapa y distancias calculadas con
   la fórmula de Haversine desde tu ubicación real.
4. **Detalle de plan** — aforo con barra de ocupación, requisitos de asistencia,
   lista de asistentes y unirse/cancelar con validación de reglas.
5. **Creación de planes** — formulario en tres pasos con vista previa en vivo y
   selección del punto de reunión tocando el mapa.
6. **Chat interno** — mensajería por plan, visible **solo** para quienes asisten.
7. **Perfil y agenda** — planes propios, planes organizados y panel de privacidad.

### Recorrido sugerido para la presentación (3 minutos)

1. Intenta entrar con `alguien@gmail.com` → se rechaza por dominio.
2. Entra como **Regina Valenzuela** (cuenta de prueba).
3. En el feed, activa *Solo los que puedo unirme*: desaparece el plan de foráneos.
4. Abre **Mapa**, filtra por *Deportivo* y selecciona un pin.
5. Entra a un plan, únete → se abre el chat y escribe un mensaje.
6. Ve a **Crear** y publica un plan tocando el mapa para colocar el pin.
7. Revisa **Perfil** → el plan nuevo aparece en tu agenda.

---

## Stack

| Capa | Tecnología | Por qué |
| --- | --- | --- |
| Frontend web | Next.js 15 (App Router) + React 19 | Prototipado rápido, rutas por archivo |
| Estilos | TailwindCSS 4 | Diseño consistente sin salir del JSX |
| Mapas | Leaflet + OpenStreetMap | Gratis, sin API key ni tarjeta |
| Backend / BD / Auth | Supabase (PostgreSQL) | Auth por dominio, Realtime y Storage sin servidor propio |
| Móvil (fase posterior) | React Native + Expo | Reutiliza TypeScript y el cliente de Supabase |
| Diseño | Figma | Flujos antes de codificar |

---

## Cómo correrlo

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>.

No hace falta configurar nada: el proyecto arranca en **modo demostración**, con
datos semilla en memoria que persisten en `localStorage`. Un aviso en la parte
superior lo indica en todo momento.

---

## Arquitectura del código

```
src/
├── app/
│   ├── page.tsx              Login + registro (validación de dominio)
│   ├── layout.tsx            Layout raíz y proveedor de estado
│   └── (app)/                Zona autenticada
│       ├── layout.tsx        Navegación, guardia de sesión, aviso de modo demo
│       ├── planes/           Feed y detalle del plan (+ chat)
│       ├── mapa/             Mapa interactivo con lista lateral
│       ├── crear/            Alta de planes con selector en mapa
│       └── perfil/           Perfil, agenda y privacidad
├── components/               Avatar, ChipCategoria, TarjetaPlan, Chat, mapas
└── lib/
    ├── types.ts              Modelo de datos (espeja el esquema SQL)
    ├── seed.ts               Datos de demostración
    ├── store.tsx             Estado global — la capa que Supabase reemplazará
    ├── supabase.ts           Cliente y bandera MODO_DEMO
    ├── geo.ts                Haversine, distancias y minutos a pie
    ├── formato.ts            Fechas y duraciones en español
    └── useUbicacion.ts       Geolocalización del navegador con respaldo

supabase/schema.sql           Esquema real: tablas, triggers, RLS y Realtime
```

---

## Conectar el backend real

El archivo [`supabase/schema.sql`](supabase/schema.sql) ya contiene todo el
diseño de datos listo para ejecutarse:

- Tablas `perfiles`, `planes`, `asistencias` y `mensajes`.
- **Triggers** que rechazan correos fuera de `@unison.mx`, impiden exceder el
  cupo máximo e inscriben al anfitrión automáticamente.
- **Row Level Security**: los planes solo los ven estudiantes autenticados, solo
  el anfitrión edita el suyo, y el chat solo lo leen y escriben los asistentes.
- `mensajes` publicada en Realtime para el chat en vivo.

Pasos:

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Pega `supabase/schema.sql` en *SQL Editor* y ejecútalo.
3. Copia `.env.local.example` a `.env.local` y llena las dos variables.
4. Migra las funciones de `src/lib/store.tsx` a consultas de Supabase. La firma
   de cada función ya está pensada para ese cambio, así que las pantallas no se
   tocan.

---

## Lo que falta (el otro 85%)

- [ ] Conectar Supabase Auth (OTP al correo institucional) y sustituir el store
- [ ] Chat en tiempo real con Supabase Realtime
- [ ] Notificaciones (recordatorio del plan, cambios de sede, cancelaciones)
- [ ] Lista de espera cuando el cupo se llena
- [ ] Reportes y moderación de planes
- [ ] Sistema de intereses y recomendaciones personalizadas
- [ ] Aplicación móvil en React Native + Expo
- [ ] Pruebas automatizadas y despliegue continuo

---

Proyecto académico · Ingeniería de Software · Universidad de Sonora
