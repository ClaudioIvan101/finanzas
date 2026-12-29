"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUp, ChartNoAxesColumn, ChevronDown, FlaskConical, ReceiptText,
  Square, SquarePen, Wallet,
} from "lucide-react";
import { Avatar } from "./avatar";
import { assistants, demoTransport, type Assistant, type BotRequest } from "./bot";
import styles from "./inbox.module.css";

const suggestions = [
  { label: "Registrar gasto", text: "Gasté $ 8.500 en comida", Icon: ReceiptText },
  { label: "Consultar saldo", text: "¿Cuál es mi saldo disponible?", Icon: Wallet },
  { label: "Resumen del mes", text: "¿Cuánto gasté este mes?", Icon: ChartNoAxesColumn },
];

type Turn = BotRequest & { reply?: string; error?: boolean };

export function Inbox() {
  const [assistant, setAssistant] = useState<Assistant>("Menta");
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const input = useRef<HTMLTextAreaElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  const last = turns.at(-1);
  const busy = Boolean(last && !last.reply && !last.error);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [turns]);

  function reset() {
    request.current?.abort();
    request.current = null;
    setTurns([]);
    setDraft("");
    input.current?.focus();
  }

  async function send(message: BotRequest, retry = false) {
    if (request.current || !message.text) return;
    const controller = new AbortController();
    request.current = controller;
    const previous = retry ? turns.slice(0, -1) : turns;
    setTurns([...previous, message]);
    if (!retry) setDraft("");
    input.current?.focus();
    try {
      const reply = await demoTransport(message, controller.signal);
      if (!controller.signal.aborted) setTurns([...previous, { ...message, reply }]);
    } catch {
      if (!controller.signal.aborted) setTurns([...previous, { ...message, error: true }]);
    } finally {
      if (request.current === controller) request.current = null;
    }
  }

  return (
    <main className={styles.inbox}>
      <header className={styles.top}>
        <h1>Inbox</h1>
        <span><FlaskConical size={15} aria-hidden /> Demo</span>
        {(last || draft) && (
          <button onClick={reset}><SquarePen size={16} aria-hidden /> Nuevo chat</button>
        )}
      </header>
      <div className={styles.workspace}>
        {last ? (
          <div className={styles.thread} role="log" aria-label="Conversación" ref={thread} tabIndex={0}>
            {turns.map((turn, index) => (
              <div key={index}>
                <p className={styles.question}>{turn.text}</p>
                <div className={styles.answer}>
                  <Avatar name={turn.assistant} size={38} />
                  <div>
                    <strong>{turn.assistant}</strong>
                    <p>{turn.error ? "No se pudo obtener la respuesta." : turn.reply ?? "Escribiendo…"}</p>
                    {turn.error && turn === last && (
                      <button onClick={() => send({ text: turn.text, assistant: turn.assistant }, true)}>
                        Reintentar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.welcome}>
            <div className={styles.faces} role="group" aria-label="Elegir asistente">
              {(["Sol", "Menta", "Nube"] as const).map((name) => (
                <button key={name} aria-label={name} aria-pressed={assistant === name}
                  title={name} onClick={() => setAssistant(name)}>
                  <Avatar name={name} size={92} />
                </button>
              ))}
            </div>
            <h2>¿En qué te ayudo hoy?</h2>
            <p>Soy {assistant}. Podés probar un registro o consultar tus finanzas.</p>
          </div>
        )}
        <form className={styles.composer} onSubmit={(event) => {
          event.preventDefault();
          send({ text: draft.trim(), assistant });
        }}>
          <textarea
            ref={input}
            rows={2}
            maxLength={1000}
            placeholder="Escribí un mensaje…"
            aria-label="Mensaje"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <div className={styles.tools}>
            <label className={styles.picker}>
              <Avatar name={assistant} size={30} />
              {assistant}
              <ChevronDown size={15} aria-hidden />
              <select aria-label="Asistente" value={assistant}
                onChange={(event) => setAssistant(event.target.value as Assistant)}>
                {assistants.map((name) => <option key={name}>{name}</option>)}
              </select>
            </label>
            {draft.length >= 900 && <small>{draft.length}/1000</small>}
            {busy ? (
              <button key="stop" type="button" aria-label="Detener respuesta" onClick={() => {
                request.current?.abort();
                request.current = null;
                setTurns([...turns.slice(0, -1), { ...last!, reply: "Respuesta detenida." }]);
                input.current?.focus();
              }}>
                <Square size={14} fill="currentColor" />
              </button>
            ) : (
              <button key="send" type="submit" disabled={!draft.trim()} aria-label="Enviar mensaje">
                <ArrowUp size={21} strokeWidth={2.4} />
              </button>
            )}
          </div>
        </form>
        {!last && (
          <div className={styles.suggestions}>
            {suggestions.map(({ label, text, Icon }) => (
              <button key={label} onClick={() => {
                setDraft(text);
                input.current?.focus();
              }}>
                <Icon size={16} aria-hidden /> {label}
              </button>
            ))}
          </div>
        )}
        <p className={styles.note}>Datos de ejemplo. No se guardan movimientos.</p>
      </div>
    </main>
  );
}
