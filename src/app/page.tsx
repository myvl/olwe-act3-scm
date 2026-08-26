"use client";

import { useState } from "react";
import {
  CUENTAS,
  DOMINIO_INSTITUCIONAL,
  autenticar,
  type Resultado,
} from "@/lib/auth";

export default function Login() {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [resultado, setResultado] = useState<Resultado | null>(null);

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    setResultado(autenticar(correo, contrasena));
  }

  function limpiar() {
    setCorreo("");
    setContrasena("");
    setResultado(null);
  }

  return (
    <div className="contenedor">
      <h1>Plan Búho — Inicio de sesión</h1>
      <p className="subtitulo">
        Módulo de autenticación institucional · prototipo no funcional
      </p>

      {resultado && !resultado.ok && (
        <p className="mensaje error">
          <strong>Acceso rechazado.</strong> {resultado.mensaje}
          <br />
          <span className="codigo">Código: {resultado.codigo}</span>
        </p>
      )}

      {resultado?.ok && (
        <p className="mensaje exito">
          <strong>Acceso concedido.</strong> Bienvenida/o, {resultado.cuenta.nombre}.
          <br />
          Expediente detectado: <span className="codigo">{resultado.expediente}</span>
          <br />
          {resultado.cuenta.carrera} · {resultado.cuenta.semestre}° semestre
          <br />
          <span className="codigo">Código: ACCESO_CONCEDIDO</span>
        </p>
      )}

      <form onSubmit={enviar} noValidate>
        <fieldset>
          <legend>Credenciales</legend>

          <label htmlFor="correo">Correo institucional</label>
          <input
            id="correo"
            name="correo"
            type="text"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder={`ejemplo@${DOMINIO_INSTITUCIONAL}`}
          />

          <label htmlFor="contrasena">Contraseña</label>
          <input
            id="contrasena"
            name="contrasena"
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
          />

          <button type="submit">Iniciar sesión</button>{" "}
          <button type="button" onClick={limpiar}>
            Limpiar
          </button>
        </fieldset>
      </form>

      <h2>Cuentas de prueba</h2>
      <table>
        <thead>
          <tr>
            <th>Correo</th>
            <th>Contraseña</th>
            <th>Estudiante</th>
          </tr>
        </thead>
        <tbody>
          {CUENTAS.map((c) => (
            <tr key={c.correo}>
              <td className="codigo">{c.correo}</td>
              <td className="codigo">{c.contrasena}</td>
              <td>{c.nombre}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Casos de prueba de la validación</h2>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Entrada</th>
            <th>Resultado esperado</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td>Correo vacío</td>
            <td className="codigo">CORREO_VACIO</td>
          </tr>
          <tr>
            <td>2</td>
            <td>
              <span className="codigo">regina.unison.mx</span> (sin @)
            </td>
            <td className="codigo">FORMATO_INVALIDO</td>
          </tr>
          <tr>
            <td>3</td>
            <td>
              <span className="codigo">regina@gmail.com</span>
            </td>
            <td className="codigo">DOMINIO_NO_INSTITUCIONAL</td>
          </tr>
          <tr>
            <td>4</td>
            <td>Correo válido, contraseña vacía</td>
            <td className="codigo">CONTRASENA_VACIA</td>
          </tr>
          <tr>
            <td>5</td>
            <td>
              <span className="codigo">a000000000@unison.mx</span> (no existe)
            </td>
            <td className="codigo">CUENTA_NO_ENCONTRADA</td>
          </tr>
          <tr>
            <td>6</td>
            <td>Cuenta real con contraseña equivocada</td>
            <td className="codigo">CONTRASENA_INCORRECTA</td>
          </tr>
          <tr>
            <td>7</td>
            <td>
              <span className="codigo">a219203344@unison.mx</span> /{" "}
              <span className="codigo">buho2026</span>
            </td>
            <td className="codigo">ACCESO_CONCEDIDO</td>
          </tr>
        </tbody>
      </table>

      <h2>Notas</h2>
      <p className="ayuda">
        Esta entrega valida únicamente la lógica de acceso. No hay servidor, base
        de datos ni sesión persistente: las cuentas viven en memoria y las
        contraseñas están en texto plano por tratarse de datos de prueba.
        <br />
        La regla central del sistema es el filtro de dominio{" "}
        <span className="codigo">@{DOMINIO_INSTITUCIONAL}</span>, que mantiene la
        plataforma cerrada a estudiantes de la Universidad de Sonora.
        <br />
        Lógica de validación en <span className="codigo">src/lib/auth.ts</span>.
      </p>
    </div>
  );
}
