"use client";

import { useEffect, useRef, useState } from "react";
import { horaCorta } from "@/lib/formato";
import { useStore } from "@/lib/store";

export default function Chat({ planId }: { planId: string }) {
  const { usuario, mensajesDe, enviarMensaje, perfilPorId } = useStore();
  const [texto, setTexto] = useState("");
  const finRef = useRef<HTMLDivElement>(null);

  const mensajes = mensajesDe(planId);

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensajes.length]);

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    enviarMensaje(planId, texto);
    setTexto("");
  }

  return (
    <section className="superficie flex h-[420px] flex-col rounded-2xl">
      <header className="flex items-center gap-2 border-b border-[var(--borde)] px-4 py-3">
        <span aria-hidden>💬</span>
        <h2 className="text-sm font-semibold">Chat del plan</h2>
        <span className="texto-suave ml-auto text-xs">
          Privado · solo asistentes
        </span>
      </header>

      <div className="scroll-fino flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {mensajes.length === 0 && (
          <p className="texto-suave py-8 text-center text-sm">
            Todavía no hay mensajes. Rompe el hielo 👋
          </p>
        )}

        {mensajes.map((m) => {
          const autor = perfilPorId(m.perfilId);
          const mio = m.perfilId === usuario?.id;
          return (
            <div
              key={m.id}
              className={`flex items-end gap-2 ${mio ? "flex-row-reverse" : ""}`}
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--fondo)] text-sm">
                {autor?.avatar ?? "👤"}
              </span>
              <div
                className={`max-w-[75%] rounded-2xl px-3 py-2 ${
                  mio
                    ? "rounded-br-sm bg-uni-700 text-white"
                    : "rounded-bl-sm bg-[var(--fondo)]"
                }`}
              >
                {!mio && (
                  <p className="mb-0.5 text-xs font-semibold text-uni-600 dark:text-uni-200">
                    {autor?.nombre.split(" ")[0]}
                  </p>
                )}
                <p className="text-sm break-words whitespace-pre-wrap">
                  {m.texto}
                </p>
                <p
                  className={`mt-1 text-right text-[10px] ${
                    mio ? "text-uni-200" : "texto-suave"
                  }`}
                >
                  {horaCorta(m.creadoEn)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={finRef} />
      </div>

      <form
        onSubmit={enviar}
        className="flex gap-2 border-t border-[var(--borde)] p-3"
      >
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escribe un mensaje…"
          aria-label="Mensaje"
          className="flex-1 rounded-xl border border-[var(--borde)] bg-[var(--fondo)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-uni-400"
        />
        <button
          type="submit"
          disabled={!texto.trim()}
          className="rounded-xl bg-uni-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-uni-600 disabled:opacity-40"
        >
          Enviar
        </button>
      </form>
    </section>
  );
}
