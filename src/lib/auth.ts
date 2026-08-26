/**
 * Módulo de autenticación — PROTOTIPO NO FUNCIONAL
 *
 * Valida el acceso contra una lista de cuentas falsas en memoria. No hay
 * servidor, ni base de datos, ni cifrado: el objetivo de esta entrega es
 * comprobar únicamente la lógica de validación y rechazo del correo
 * institucional.
 *
 * Las contraseñas están en texto plano a propósito, porque son datos de prueba.
 * Al conectar Supabase Auth, esta lista desaparece y el cotejo lo hace el
 * servidor contra un hash.
 */

export const DOMINIO_INSTITUCIONAL =
  process.env.NEXT_PUBLIC_DOMINIO_PERMITIDO ?? "unison.mx";

export type CuentaFalsa = {
  correo: string;
  contrasena: string;
  nombre: string;
  carrera: string;
  semestre: number;
};

/** Cuentas de prueba. Simulan el padrón de estudiantes activos. */
export const CUENTAS: CuentaFalsa[] = [
  {
    correo: "a219203344@unison.mx",
    contrasena: "buho2026",
    nombre: "Regina Valenzuela",
    carrera: "Ingeniería en Sistemas de Información",
    semestre: 6,
  },
  {
    correo: "a221004512@unison.mx",
    contrasena: "medicina1",
    nombre: "Diego Ontiveros",
    carrera: "Medicina",
    semestre: 4,
  },
  {
    correo: "a220117788@unison.mx",
    contrasena: "teatro123",
    nombre: "Ximena Bracamontes",
    carrera: "Artes Escénicas",
    semestre: 8,
  },
];

export type CodigoError =
  | "CORREO_VACIO"
  | "FORMATO_INVALIDO"
  | "DOMINIO_NO_INSTITUCIONAL"
  | "CONTRASENA_VACIA"
  | "CUENTA_NO_ENCONTRADA"
  | "CONTRASENA_INCORRECTA";

export type Resultado =
  | { ok: true; cuenta: CuentaFalsa; expediente: string }
  | { ok: false; codigo: CodigoError; mensaje: string };

const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Formato obligatorio de la parte local: la letra "a" seguida de exactamente
 * nueve dígitos. Es la forma del expediente en la Universidad de Sonora.
 */
const FORMATO_EXPEDIENTE = /^a\d{9}$/;

/** Extrae el número de expediente de la parte local del correo. */
export function extraerExpediente(correo: string): string {
  const local = correo.split("@")[0] ?? "";
  return local.replace(/\D/g, "");
}

export function esDominioInstitucional(correo: string): boolean {
  return correo.toLowerCase().endsWith(`@${DOMINIO_INSTITUCIONAL}`);
}

export function esExpedienteValido(correo: string): boolean {
  return FORMATO_EXPEDIENTE.test(correo.split("@")[0] ?? "");
}

/**
 * Explica por qué la parte local no cumple el formato "a" + 9 dígitos.
 * Devuelve null cuando sí lo cumple.
 */
function motivoExpediente(local: string): string | null {
  if (FORMATO_EXPEDIENTE.test(local)) return null;

  const ejemplo = `a219203344@${DOMINIO_INSTITUCIONAL}`;

  if (!local.startsWith("a")) {
    return `El correo debe comenzar con la letra «a» seguida de 9 dígitos. Ejemplo: ${ejemplo}`;
  }

  const digitos = local.slice(1);

  if (!/^\d*$/.test(digitos)) {
    return `Después de la «a» solo puede haber dígitos. Ejemplo: ${ejemplo}`;
  }

  return `El expediente debe tener exactamente 9 dígitos después de la «a»; este tiene ${digitos.length}. Ejemplo: ${ejemplo}`;
}

/**
 * Ejecuta las validaciones en orden y devuelve el primer motivo de rechazo.
 *
 * El orden importa: todo lo que se refiere a la forma del correo se comprueba
 * antes de consultar el padrón, de modo que un correo mal escrito nunca revela
 * si existe o no una cuenta con ese valor.
 */
export function autenticar(correoCrudo: string, contrasena: string): Resultado {
  const correo = correoCrudo.trim().toLowerCase();

  // 1. Campo vacío
  if (correo === "") {
    return {
      ok: false,
      codigo: "CORREO_VACIO",
      mensaje: "Escribe tu correo institucional.",
    };
  }

  // 2. Forma general de un correo
  if (!FORMATO_CORREO.test(correo)) {
    return {
      ok: false,
      codigo: "FORMATO_INVALIDO",
      mensaje: "El correo no tiene un formato válido (falta @ o el dominio).",
    };
  }

  // 3. Dominio institucional — la regla central del sistema
  if (!esDominioInstitucional(correo)) {
    return {
      ok: false,
      codigo: "DOMINIO_NO_INSTITUCIONAL",
      mensaje: `Acceso denegado: solo se permiten correos @${DOMINIO_INSTITUCIONAL}. Plan Búho es un espacio cerrado para estudiantes de la Universidad de Sonora.`,
    };
  }

  // 4. Estructura del expediente: "a" + 9 dígitos.
  //    Si falla, se rechaza aquí mismo y nunca se consulta el padrón.
  const problema = motivoExpediente(correo.split("@")[0]);
  if (problema) {
    return { ok: false, codigo: "FORMATO_INVALIDO", mensaje: problema };
  }

  // 5. Contraseña presente
  if (contrasena === "") {
    return {
      ok: false,
      codigo: "CONTRASENA_VACIA",
      mensaje: "Escribe tu contraseña.",
    };
  }

  // 6. La cuenta debe existir en el padrón
  const cuenta = CUENTAS.find((c) => c.correo === correo);
  if (!cuenta) {
    return {
      ok: false,
      codigo: "CUENTA_NO_ENCONTRADA",
      mensaje:
        "El correo tiene el formato correcto, pero no existe un expediente activo con ese número.",
    };
  }

  // 7. Credenciales
  if (cuenta.contrasena !== contrasena) {
    return {
      ok: false,
      codigo: "CONTRASENA_INCORRECTA",
      mensaje: "Contraseña incorrecta.",
    };
  }

  return { ok: true, cuenta, expediente: extraerExpediente(correo) };
}
