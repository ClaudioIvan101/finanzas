import { useEffect, useRef, useState, useTransition } from "react";
import { X } from "lucide-react";
import { categories, type Ledger, type Resource } from "./domain";
import { save } from "./actions";

export type Selection = { resource: Resource; id: string };
export const labels = {
  accounts: "cuenta",
  entries: "movimiento",
  budgets: "presupuesto",
  goals: "meta",
};
const decimal = (amount = 0) => (amount / 100).toFixed(2).replace(".", ",");
const moneyPattern = "-?[0-9]{1,11}([.,][0-9]{1,2})?";

export function Editor({
  ledger,
  selection,
  month,
  today,
  close,
}: {
  ledger: Ledger;
  selection: Selection;
  month: string;
  today: string;
  close: () => void;
}) {
  const { resource, id } = selection;
  const row = ledger[resource].find((x) => x.id === id);
  const entry = row && "kind" in row ? row : null;
  const [kind, setKind] = useState(entry?.kind ?? "expense");
  const [removing, setRemoving] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const transfer = kind === "transfer";
  const accountOptions = ledger.accounts.map((x) => (
    <option value={x.id} key={x.id}>
      {x.name}
    </option>
  ));
  const categoryOptions = categories.map((c) => <option key={c}>{c}</option>);
  const amountLabel = {
    accounts: "Saldo inicial",
    entries: "Importe",
    goals: "Objetivo",
    budgets: "Límite mensual",
  }[resource];
  const title = removing
    ? "Eliminar"
    : row
      ? "Editar"
      : resource === "accounts" || resource === "goals"
        ? "Nueva"
        : "Nuevo";
  return (
    <dialog
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) close();
      }}
      aria-labelledby="editor-title"
      className="m-auto max-h-[92dvh] w-[min(94vw,440px)] rounded-3xl p-6 bg-card text-foreground shadow-xl backdrop:bg-primary/30"
    >
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold" id="editor-title">
          {title} {labels[resource]}
        </h2>
        <button
          type="button"
          disabled={pending}
          aria-label="Cerrar"
          onClick={close}
        >
          <X />
        </button>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = Object.fromEntries(new FormData(event.currentTarget));
          if (entry || resource === "entries") {
            if (transfer && data.account === data.destination)
              return setMessage("Elige dos cuentas distintas.");
          }
          const input = {
            ...data,
            id,
            resource,
            action: removing ? "delete" : row ? "update" : "create",
            category: data.category ?? null,
            destination: data.destination ?? null,
          };
          start(async () => {
            try {
              const error = await save(input);
              if (error) setMessage(error);
              else close();
            } catch {
              setMessage("No se pudo confirmar el cambio. Revisa tu conexión.");
            }
          });
        }}
      >
        <fieldset
          disabled={pending}
          className="grid gap-4 text-sm font-medium [&_input]:mt-1 [&_input]:block [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:p-3 [&_select]:mt-1 [&_select]:block [&_select]:w-full [&_select]:rounded-xl [&_select]:border [&_select]:p-3"
        >
          {removing ? (
            <p>Esta acción no se puede deshacer.</p>
          ) : (
            <>
              {resource === "entries" && (
                <label>
                  Tipo
                  <select
                    name="kind"
                    value={kind}
                    onChange={(e) => setKind(e.target.value as typeof kind)}
                  >
                    <option value="expense">Gasto</option>
                    <option value="income">Ingreso</option>
                    <option
                      value="transfer"
                      disabled={ledger.accounts.length < 2}
                    >
                      Transferencia
                      {ledger.accounts.length < 2
                        ? " (requiere dos cuentas)"
                        : ""}
                    </option>
                  </select>
                </label>
              )}
              {resource !== "budgets" && (
                <label>
                  {resource === "entries" ? "Descripción" : "Nombre"}
                  <input
                    required
                    name="name"
                    maxLength={70}
                    defaultValue={row && "name" in row ? row.name : ""}
                  />
                </label>
              )}
              <label>
                {amountLabel} (ARS)
                <input
                  required
                  pattern={moneyPattern}
                  inputMode="decimal"
                  name="amount"
                  placeholder="0,00"
                  defaultValue={
                    row
                      ? decimal(row.amount)
                      : resource === "accounts"
                        ? "0"
                        : ""
                  }
                />
              </label>
              {resource === "entries" && (
                <>
                  <label>
                    Fecha
                    <input
                      type="date"
                      name="date"
                      required
                      defaultValue={
                        entry?.date ??
                        (today.startsWith(month) ? today : month + "-01")
                      }
                    />
                  </label>
                  <label>
                    {transfer ? "Origen" : "Cuenta"}
                    <select
                      required
                      name="account"
                      defaultValue={entry?.account}
                    >
                      {accountOptions}
                    </select>
                  </label>
                  {transfer && (
                    <label>
                      Destino
                      <select
                        required
                        name="destination"
                        defaultValue={
                          entry?.destination ?? ledger.accounts[1]?.id
                        }
                      >
                        {accountOptions}
                      </select>
                    </label>
                  )}
                </>
              )}
              {(resource === "budgets" ||
                (resource === "entries" && !transfer)) && (
                <label>
                  Categoría
                  <select
                    name="category"
                    defaultValue={
                      row && "category" in row
                        ? (row.category ?? undefined)
                        : undefined
                    }
                  >
                    {categoryOptions}
                  </select>
                </label>
              )}
              {resource === "budgets" && (
                <label>
                  Mes
                  <input
                    type="month"
                    required
                    name="month"
                    defaultValue={month}
                  />
                </label>
              )}
              {resource === "goals" && (
                <label>
                  Ahorrado (ARS)
                  <input
                    name="saved"
                    required
                    inputMode="decimal"
                    pattern={moneyPattern}
                    defaultValue={decimal(
                      row && "saved" in row ? row.saved : 0,
                    )}
                  />{" "}
                  <small>
                    Seguimiento manual. No modifica el saldo de tus cuentas.
                  </small>
                </label>
              )}
            </>
          )}
          {message && (
            <p role="alert" className="text-red-700">
              {message}
            </p>
          )}
          <div className="mt-2 flex items-center justify-between gap-3">
            {row && (
              <button
                className="text-red-700"
                type="button"
                onClick={() => {
                  setMessage("");
                  setRemoving(!removing);
                }}
              >
                {removing ? "Cancelar" : "Eliminar"}
              </button>
            )}
            <button
              type="submit"
              className={
                "flex-1 rounded-xl p-3 font-semibold text-white " +
                (removing ? "bg-red-700" : "bg-primary")
              }
            >
              {pending
                ? "Guardando…"
                : removing
                  ? "Confirmar eliminación"
                  : "Guardar"}
            </button>
          </div>
        </fieldset>
      </form>
    </dialog>
  );
}
