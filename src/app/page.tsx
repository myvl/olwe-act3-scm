"use client";

import { useState } from "react";
import {
  CUENTAS,
  DOMINIO_INSTITUCIONAL,
  autenticar,
  type Resultado,
} from "@/lib/auth";

type Plan = {
  id: number;
  titulo: string;
  fecha: string;
  lugar: string;
  inscritos: number;
  cupoMaximo: number;
};

const PLANES_INICIALES: Plan[] = [
  {
    id: 1,
    titulo: "Tarde de estudio — Ingeniería de Software",
    fecha: "Viernes 17:00",
    lugar: "Biblioteca Central UNISON",
    inscritos: 4,
    cupoMaximo: 10,
  },
  {
    id: 2,
    titulo: "Café y repaso de Redes",
    fecha: "Sábado 11:00",
    lugar: "Cafetería Edificio 5J",
    inscritos: 6,
    cupoMaximo: 6,
  },
];

export default function Login() {
  const [vista, setVista] = useState<"login" | "explorar">("login");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [planes, setPlanes] = useState<Plan[]>(PLANES_INICIALES);
  const [mensajePlan, setMensajePlan] = useState<string | null>(null);

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    setResultado(autenticar(correo, contrasena));
  }

  function limpiar() {
    setCorreo("");
    setContrasena("");
    setResultado(null);
  }

  function unirseAPlan(id: number) {
    setPlanes((prev) =>
      prev.map((p) =>
        p.id === id && p.inscritos < p.cupoMaximo
          ? { ...p, inscritos: p.inscritos + 1 }
          : p
      )
    );
    setMensajePlan("Te has unido al plan correctamente.");
  }

  return (
    <div className="contenedor">
      <nav style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
        <button type="button" onClick={() => setVista("login")}>
          Inicio de sesión
        </button>
        <button type="button" onClick={() => setVista("explorar")}>
          Explorar planes
        </button>
      </nav>

      {vista === "login" && (
        <>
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
              <strong>Acceso concedido.</strong> Bienvenida/o,{" "}
              {resultado.cuenta.nombre}.
              <br />
              Expediente detectado:{" "}
              <span className="codigo">{resultado.expediente}</span>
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
        </>
      )}

      {vista === "explorar" && (
        <>
          <h1>Plan Búho — Explorar planes</h1>
          <p className="subtitulo">
            Actividades disponibles para la comunidad UNISON
          </p>

          {mensajePlan && <p className="mensaje exito">{mensajePlan}</p>}

          <div style={{ display: "grid", gap: "12px" }}>
            {planes.map((plan) => {
              const lleno = plan.inscritos >= plan.cupoMaximo;
              return (
                <div
                  key={plan.id}
                  style={{
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                    padding: "12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <strong>{plan.titulo}</strong>
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: "12px",
                        fontSize: "0.85rem",
                        backgroundColor: lleno ? "#e5e7eb" : "#dcfce7",
                        color: lleno ? "#374151" : "#166534",
                      }}
                    >
                      {lleno
                        ? "Lleno"
                        : `${plan.inscritos}/${plan.cupoMaximo} lugares`}
                    </span>
                  </div>
                  <p>
                    {plan.fecha} · {plan.lugar}
                  </p>
                  <button
                    type="button"
                    disabled={lleno}
                    onClick={() => unirseAPlan(plan.id)}
                  >
                    {lleno ? "Sin cupo disponible" : "Unirse al plan"}
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}