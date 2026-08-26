# 🦉 Plan Búho

Plataforma web y móvil para la comunidad estudiantil de la **Universidad de
Sonora**. Centraliza la creación, gestión y descubrimiento de planes
extracurriculares, académicos y sociales dentro de un ecosistema cerrado y
verificado.

---

## Avance actual: módulo de autenticación

Esta entrega implementa **únicamente el inicio de sesión con correo
institucional**, con datos falsos y sin backend. El objetivo es comprobar la
lógica de validación y rechazo, no el diseño ni el resto del sistema.

- Pantalla: [`src/app/page.tsx`](src/app/page.tsx) — diseño deliberadamente simple.
- Lógica: [`src/lib/auth.ts`](src/lib/auth.ts) — validaciones en cadena con código de error.

### Ejecutar

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>.

### Cuentas de prueba

| Correo | Contraseña | Estudiante |
| --- | --- | --- |
| `a219203344@unison.mx` | `buho2026` | Regina Valenzuela |
| `a221004512@unison.mx` | `medicina1` | Diego Ontiveros |
| `a220117788@unison.mx` | `teatro123` | Ximena Bracamontes |

### Formato obligatorio del correo

```
a219203344@unison.mx
│└───┬────┘└────┬───┘
│    │          └── dominio institucional
│    └── exactamente 9 dígitos
└── la letra «a»
```

Si falta cualquiera de las dos reglas de forma, el correo se rechaza como
`FORMATO_INVALIDO` y **no se consulta el padrón**: un correo mal escrito nunca
revela si existe o no una cuenta con ese valor.

### Casos de prueba

| # | Entrada | Resultado esperado |
| --- | --- | --- |
| 1 | Correo vacío | `CORREO_VACIO` |
| 2 | `a219203344.unison.mx` (sin @) | `FORMATO_INVALIDO` |
| 3 | `a219203344@gmail.com` (dominio ajeno) | `DOMINIO_NO_INSTITUCIONAL` |
| 4 | `regina@unison.mx` (no empieza con «a») | `FORMATO_INVALIDO` |
| 5 | `b219203344@unison.mx` (otra letra) | `FORMATO_INVALIDO` |
| 6 | `a2192033@unison.mx` (8 dígitos) | `FORMATO_INVALIDO` |
| 7 | `a2192033445@unison.mx` (10 dígitos) | `FORMATO_INVALIDO` |
| 8 | Correo válido, contraseña vacía | `CONTRASENA_VACIA` |
| 9 | `a000000000@unison.mx` (no registrado) | `CUENTA_NO_ENCONTRADA` |
| 10 | Cuenta real, contraseña equivocada | `CONTRASENA_INCORRECTA` |
| 11 | `a219203344@unison.mx` / `buho2026` | `ACCESO_CONCEDIDO` |

La tabla también aparece en la propia pantalla, para poder ejecutarlos en vivo
durante la revisión.

### Cómo funciona la validación

`autenticar()` aplica siete comprobaciones en orden y devuelve el primer motivo
de rechazo junto con un código. Todo lo relativo a la **forma** del correo se
comprueba antes de tocar el padrón:

1. Campo de correo no vacío
2. Formato general de correo electrónico
3. **Dominio `@unison.mx`** — la regla central del sistema
4. **Expediente `a` + 9 dígitos** — estructura de la parte local
5. Campo de contraseña no vacío
6. La cuenta existe en el padrón simulado
7. La contraseña coincide

El correo se normaliza antes de validar (espacios y mayúsculas), así que
`  A219203344@UNISON.MX  ` se acepta igual. El dominio permitido se lee de
`NEXT_PUBLIC_DOMINIO_PERMITIDO`, así que cambiarlo no exige tocar el código.

Cuando falla el paso 4, el mensaje precisa qué está mal: que no empieza con «a»,
que hay caracteres no numéricos, o cuántos dígitos tiene de más o de menos.

> Sin servidor, sin base de datos y sin sesión persistente. Las contraseñas están
> en texto plano por tratarse de datos de prueba; al conectar Supabase Auth el
> cotejo lo hará el servidor contra un hash.

---

## Código en espera

El resto del prototipo (feed, mapa, detalle de plan, creación, chat y perfil) ya
está desarrollado pero **apartado** hasta que corresponda al avance requerido:

- Carpeta [`_por-integrar/`](_por-integrar/README.md) — fuera de la compilación,
  con instrucciones de reintegración por etapas.
- Rama de git `prototipo-completo` — el proyecto entero, recuperable con
  `git checkout prototipo-completo`.

Ver [`_por-integrar/README.md`](_por-integrar/README.md) para el orden de
integración.

---

## Documentación

[`docs/Plan-Buho-Documentacion.docx`](docs/) — documentación técnica y funcional
del sistema completo: arquitectura, modelo de datos, diagrama entidad-relación,
matriz de requisitos y decisiones técnicas.

---

## Stack del proyecto

| Capa | Tecnología |
| --- | --- |
| Frontend web | Next.js 15 (App Router) + React 19 |
| Estilos | TailwindCSS 4 |
| Mapas | Leaflet + OpenStreetMap |
| Backend / BD / Auth | Supabase (PostgreSQL) |
| Móvil (fase posterior) | React Native + Expo |
| Diseño | Figma |

El esquema de base de datos completo, con triggers y Row Level Security, está en
[`supabase/schema.sql`](supabase/schema.sql).

---

Proyecto académico · Ingeniería de Software · Universidad de Sonora
