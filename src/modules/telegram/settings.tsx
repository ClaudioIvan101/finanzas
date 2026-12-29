"use client";

import { useState, useTransition } from "react";
import { Send } from "lucide-react";
import { manageTelegram } from "./actions";

type State = Awaited<ReturnType<typeof manageTelegram>>;
export type TelegramStatus = Exclude<State["status"], "pending">;

const actionStyle = "inline-flex min-h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-[var(--primary-hover)]";

export function TelegramSettings({ initial }: { initial: TelegramStatus }) {
  const [state, setState] = useState<State>({ status: initial });
  const [notice, setNotice] = useState("");
  const [busy, start] = useTransition();

  function update(action: Parameters<typeof manageTelegram>[0]) {
    start(async () => {
      setNotice("");
      try {
        const result = await manageTelegram(action);
        if (action === "status" && result.status === "ready") {
          setNotice("Todavía no se vinculó. Iniciá el bot o cancelá para generar otro enlace.");
        } else {
          setState(result);
        }
      } catch {
        setNotice("No se pudo actualizar la conexión. Volvé a intentarlo.");
      }
    });
  }

  return (
    <section className="rounded-[22px] border border-border bg-card p-6" aria-busy={busy}>
      <h2 className="flex items-center gap-2 text-base font-bold tracking-[-0.02em]">
        <Send size={18} className="text-ink" aria-hidden /> Telegram
      </h2>
      <p className="mt-2 text-sm text-muted-foreground" role="status">
        {state.status === "linked" && "Cuenta vinculada. Escribí /ayuda en tu chat privado para ver los comandos."}
        {state.status === "disabled" && "La conexión con Telegram todavía no está configurada."}
        {state.status === "ready" && "Consultá tu saldo y registrá gastos e ingresos reales desde tu chat privado. Cada movimiento requiere confirmación."}
        {state.status === "pending" && "Abrí Telegram y pulsá Iniciar. El enlace es personal, de un solo uso y vence en 5 minutos. No lo compartas."}
      </p>
      {state.status !== "disabled" && (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          {state.status === "ready" && (
            <button className={actionStyle} disabled={busy} onClick={() => update("connect")}>
              Vincular Telegram
            </button>
          )}
          {state.status === "pending" && (
            <>
              <a href={state.url} rel="noreferrer" target="_blank" className={actionStyle}>Abrir Telegram</a>
              <button className="min-h-10 text-ink" disabled={busy} onClick={() => update("status")}>Verificar conexión</button>
            </>
          )}
          {state.status !== "ready" && (
            <button className="min-h-10 text-destructive" disabled={busy} onClick={() => update("disconnect")}>
              {state.status === "linked" ? "Desvincular" : "Cancelar"}
            </button>
          )}
        </div>
      )}
      {notice && <p role="alert" className="mt-3 text-sm">{notice}</p>}
    </section>
  );
}
