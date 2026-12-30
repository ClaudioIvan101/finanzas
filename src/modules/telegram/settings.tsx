"use client";

import { useState, useTransition } from "react";
import { Send } from "lucide-react";
import { managePersonal, manageTelegram } from "./actions";
import type { telegramProfile } from "./config";

type State = Awaited<ReturnType<typeof manageTelegram>>;
export type TelegramStatus = Awaited<ReturnType<typeof telegramProfile>>;

const actionStyle = "inline-flex min-h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-[var(--primary-hover)]";

export function TelegramSettings({ initial, personal = null }: {
  initial: TelegramStatus["official"]; personal?: TelegramStatus["personal"];
}) {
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
      <h3 className="mt-4 text-sm font-semibold">Bot oficial de Finanstly</h3>
      <p className="mt-1 text-sm text-muted-foreground" role="status">
        {state.status === "linked" && "Cuenta vinculada. Escribí /ayuda en tu chat privado para ver los comandos."}
        {state.status === "disabled" && "El bot oficial aún no está disponible. Podés conectar tu propio bot."}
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
      <PersonalSettings initial={personal} />
    </section>
  );
}

function PersonalSettings({ initial }: { initial: TelegramStatus["personal"] }) {
  const [bot, setBot] = useState(initial);
  const [url, setUrl] = useState("");
  const [removing, setRemoving] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, start] = useTransition();

  function update(action: Parameters<typeof managePersonal>[0], token?: string) {
    setNotice("");
    start(async () => {
      try {
        const result = await managePersonal(action, token);
        if (result.error !== undefined) return setNotice(result.error);
        setBot(result.bot);
        setRemoving(false);
        setUrl(result.url ?? (result.bot && !result.bot.linked ? url : ""));
        setNotice(result.notice ?? "");
      } catch {
        setNotice("No se pudo actualizar el bot. Intentá de nuevo.");
      }
    });
  }

  return (
    <fieldset disabled={busy} aria-busy={busy} className="mt-5 min-w-0 border-t border-border pt-5 text-sm disabled:opacity-70">
      <h3 className="font-semibold [overflow-wrap:anywhere]">
        Bot personal{bot && " · @" + bot.username}
      </h3>
      <p className="mt-1 text-muted-foreground">
        {removing ? "El acceso se revoca en Finanstly. Para quitar también el webhook de Telegram, ingresá el token de nuevo."
          : !bot ? "Usá un bot exclusivo para tus finanzas. El token se usa una sola vez y no se guarda."
          : bot.linked ? "Cuenta vinculada. Enviá /saldo en el chat privado."
          : url ? "Abrí el enlace privado y pulsá Iniciar en los próximos 5 minutos. No lo compartas."
          : "Generá un enlace privado para terminar de vincular tu cuenta."}
      </p>
      {(!bot || removing) ? (
        <form method="post" className="mt-3" onSubmit={(event) => {
          event.preventDefault();
          const input = event.currentTarget.querySelector("input")!;
          const value = input.value;
          input.value = "";
          update(removing ? "disconnect" : "connect", value);
        }}>
          <label htmlFor="telegram-token" className="font-medium">Token de BotFather{removing && " (opcional)"}</label>
          <div className="mt-1.5 flex flex-wrap gap-2">
            <input id="telegram-token" type="password" autoComplete="off" required={!removing}
              maxLength={128} className="min-h-11 min-w-0 flex-[1_1_12rem] rounded-xl border border-border bg-background px-3 text-base focus-visible:outline-ring" />
            <button className={actionStyle}>{busy ? "Procesando…" : removing ? "Confirmar desvinculación" : "Conectar bot"}</button>
            {removing && <button type="button" onClick={() => setRemoving(false)}>Cancelar</button>}
          </div>
        </form>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          {!bot.linked && <>
            {url && <>
              <a className={actionStyle} href={url} rel="noreferrer" target="_blank">Abrir Telegram</a>
              <button type="button" className="min-h-10" onClick={() => update("status")}>Verificar conexión</button>
            </>}
            <button type="button" className={url ? "min-h-10" : actionStyle} onClick={() => update("renew")}>Generar enlace</button>
          </>}
          <button type="button" className="min-h-10 text-destructive" onClick={() => setRemoving(true)}>Desvincular bot</button>
        </div>
      )}
      {notice && <p role="status" className="mt-3">{notice}</p>}
    </fieldset>
  );
}
