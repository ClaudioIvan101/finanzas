"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  ChevronDown,
  Plus,
  Tag,
  Target,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import {
  budgetCategories,
  defaultCategories,
  type CategoryKind,
  type Entry,
  type Ledger,
  type Resource,
} from "./domain";
import type { FinanceIconId } from "./icons";
import { IconPicker } from "./components/icon-picker";
import { save } from "./actions";

export type Selection = { resource: Resource; id: string };

export const labels = {
  accounts: "cuenta",
  entries: "movimiento",
  budgets: "presupuesto",
  categories: "categoría",
  goals: "meta",
};

const decimal = (amount = 0) => (amount / 100).toFixed(2).replace(".", ",");
const moneyPattern = "-?[0-9]{1,11}([.,][0-9]{1,2})?";

const fieldClass =
  "mt-1.5 block h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 hover:border-foreground/25 focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-60";

const kindOptions: { value: Entry["kind"]; label: string }[] = [
  { value: "expense", label: "Gasto" },
  { value: "income", label: "Ingreso" },
  { value: "transfer", label: "Transferencia" },
];

const categoryKindOptions: { value: CategoryKind; label: string }[] = [
  { value: "expense", label: "Gasto" },
  { value: "income", label: "Ingreso" },
  { value: "both", label: "Ambos" },
];

function SelectField({
  label,
  name,
  defaultValue,
  required,
  children,
}: {
  label: string;
  name: string;
  defaultValue?: string | undefined;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-xs font-semibold text-muted-foreground">
      {label}
      <span className="relative mt-1.5 block">
        <select
          name={name}
          required={required}
          defaultValue={defaultValue}
          className="block h-10 w-full appearance-none rounded-xl border border-input bg-background pl-3 pr-9 text-sm font-medium text-foreground outline-none transition-[border-color,box-shadow] hover:border-foreground/25 focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-60"
        >
          {children}
        </select>
        <ChevronDown
          size={15}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
        />
      </span>
    </label>
  );
}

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
  const entry = row && "kind" in row && "account" in row ? row : null;
  const categoryRow =
    resource === "categories" && row && "kind" in row ? row : null;
  const [kind, setKind] = useState<Entry["kind"]>(entry?.kind ?? "expense");
  const [catKind, setCatKind] = useState<CategoryKind>(
    categoryRow ? (categoryRow.kind as CategoryKind) : "expense",
  );
  const initialIcon =
    row && "icon" in row ? (row.icon ?? null) : null;
  const [icon, setIcon] = useState<FinanceIconId | null>(initialIcon);
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [categoryIcon, setCategoryIcon] = useState<FinanceIconId | null>(null);
  const [createdCategory, setCreatedCategory] = useState<string>();
  const createButton = useRef<HTMLButtonElement>(null);
  const [removing, setRemoving] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);

  function backToBudget() {
    setCreatingCategory(false);
    setCategoryIcon(null);
    setMessage("");
    requestAnimationFrame(() => createButton.current?.focus());
  }
  const dismiss = creatingCategory ? backToBudget : close;

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const transfer = kind === "transfer";
  const accountOptions = ledger.accounts.map((x) => (
    <option value={x.id} key={x.id}>
      {x.name}
    </option>
  ));
  const availableCategories = ledger.categories.length
    ? ledger.categories
    : defaultCategories.map((c) => ({
        id: c.name,
        name: c.name,
        kind: c.kind,
        icon: c.icon,
      }));
  const currentCategoryValue =
    row && "category" in row ? (row.category ?? undefined) : undefined;
  const filteredCategoryNames = Array.from(
    new Set([
      ...availableCategories
        .filter((c) => c.kind === kind || c.kind === "both")
        .map((c) => c.name),
      ...(currentCategoryValue ? [currentCategoryValue] : []),
    ]),
  );
  const categoryOptions = (
    filteredCategoryNames.length
      ? filteredCategoryNames
      : availableCategories.map((c) => c.name)
  ).map((c) => <option key={c}>{c}</option>);
  const budgetOptions = budgetCategories(ledger.categories, createdCategory);
  const needsCategory = resource === "budgets" && !removing &&
    !creatingCategory && budgetOptions.length === 0;
  const amountLabel = {
    accounts: "Saldo inicial",
    entries: "Importe",
    goals: "Objetivo",
    budgets: "Límite mensual",
    categories: "",
  }[resource];
  const title = removing
    ? "Eliminar"
    : row
      ? "Editar"
      : resource === "accounts" ||
          resource === "goals" ||
          resource === "categories"
        ? "Nueva"
        : "Nuevo";

  return (
    <dialog
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) dismiss();
      }}
      onClick={(event) => {
        if (event.target === dialog.current && !pending) dismiss();
      }}
      aria-labelledby="editor-title"
      className="m-auto flex max-h-[92dvh] w-[min(94vw,460px)] flex-col overflow-visible rounded-2xl border border-border bg-card p-0 text-foreground shadow-[0_24px_60px_rgba(15,31,27,0.16)] backdrop:bg-foreground/30 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
        <h2
          className="text-lg font-bold tracking-[-0.02em] text-foreground"
          id="editor-title"
        >
          {creatingCategory ? "Nueva categoría de gasto" : `${title} ${labels[resource]}`}
        </h2>
        <button
          type="button"
          disabled={pending}
          aria-label="Cerrar"
          onClick={dismiss}
          className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground active:scale-95 disabled:opacity-50"
        >
          <X size={18} />
        </button>
      </div>

      <form
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          const data = Object.fromEntries(new FormData(event.currentTarget));
          if (entry || resource === "entries") {
            if (transfer && data.account === data.destination) {
              return setMessage("Elegí dos cuentas distintas.");
            }
          }
          const input = creatingCategory
            ? {
                ...data,
                action: "create",
                resource: "categories",
                id: crypto.randomUUID(),
                kind: "expense",
              }
            : resource === "categories"
              ? {
                  ...data,
                  id,
                  resource,
                  action: removing ? "delete" : row ? "update" : "create",
                }
              : {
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
              else if (creatingCategory) {
                setCreatedCategory(String(data.name).trim());
                backToBudget();
              }
              else close();
            } catch {
              setMessage("No se pudo confirmar el cambio. Revisá tu conexión.");
            }
          });
        }}
      >
        {creatingCategory && (
          <fieldset disabled={pending} className="px-5 py-4">
            <label htmlFor="expense-category-name" className="block text-xs font-semibold text-muted-foreground">
              Nombre
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <IconPicker
                value={categoryIcon}
                onChange={setCategoryIcon}
                defaultIcon={Tag}
                defaultLabel="Etiqueta"
                initialColor="green"
              />
              <input
                autoFocus
                id="expense-category-name"
                name="name"
                required
                maxLength={70}
                placeholder="Ej: Mascotas"
                className={`${fieldClass} mt-0`}
              />
            </div>
          </fieldset>
        )}
        <fieldset
          disabled={pending || creatingCategory}
          className={creatingCategory ? "hidden" : "flex min-h-0 flex-1 flex-col gap-3.5 overflow-visible px-5 py-4"}
        >
          {removing ? (
            <p className="py-2 text-sm leading-relaxed text-muted-foreground">
              Esta acción no se puede deshacer. Se eliminará{" "}
              <strong className="font-semibold text-foreground">
                {row && "name" in row
                  ? row.name
                  : row && "category" in row
                    ? row.category
                    : `este ${labels[resource]}`}
              </strong>{" "}
              de forma permanente.
            </p>
          ) : (
            <>
              {resource === "entries" && (
                <div>
                  <input type="hidden" name="kind" value={kind} />
                  <div
                    role="group"
                    aria-label="Tipo de movimiento"
                    className="grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1"
                  >
                    {kindOptions.map((option) => {
                      const disabled =
                        option.value === "transfer" &&
                        ledger.accounts.length < 2;
                      const active = kind === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          disabled={disabled}
                          title={
                            disabled
                              ? "Necesitás al menos dos cuentas para transferir"
                              : undefined
                          }
                          aria-pressed={active}
                          onClick={() => {
                            setKind(option.value);
                            setMessage("");
                          }}
                          className={
                            "inline-flex h-8 w-full items-center justify-center rounded-lg px-2 text-center text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-45 " +
                            (active
                              ? "bg-card text-foreground shadow-sm"
                              : "text-muted-foreground hover:text-foreground")
                          }
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {resource === "categories" && (
                <div>
                  <input type="hidden" name="kind" value={catKind} />
                  <div
                    role="group"
                    aria-label="Tipo de categoría"
                    className="grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1"
                  >
                    {categoryKindOptions.map((option) => {
                      const active = catKind === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setCatKind(option.value);
                            setMessage("");
                          }}
                          className={
                            "inline-flex h-8 w-full items-center justify-center rounded-lg px-2 text-center text-xs font-semibold transition-all " +
                            (active
                              ? "bg-card text-foreground shadow-sm"
                              : "text-muted-foreground hover:text-foreground")
                          }
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {resource !== "budgets" && (
                <div>
                  <label
                    htmlFor="editor-name"
                    className="block text-xs font-semibold text-muted-foreground"
                  >
                    {resource === "entries" ? "Descripción" : "Nombre"}
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    {resource !== "goals" && (
                      <IconPicker
                        value={icon}
                        onChange={setIcon}
                        initialColor={resource === "categories"
                          ? (row && "color" in row ? row.color ?? null : "green")
                          : undefined}
                        defaultIcon={
                          resource === "accounts"
                            ? Wallet
                            : resource === "categories"
                              ? Tag
                              : kind === "income"
                                ? ArrowDownLeft
                                : kind === "transfer"
                                  ? ArrowLeftRight
                                  : ArrowUpRight
                        }
                        defaultLabel={
                          resource === "accounts"
                            ? "Billetera"
                            : resource === "categories"
                              ? "Etiqueta"
                              : kind === "income"
                                ? "Ingreso"
                                : kind === "transfer"
                                  ? "Transferencia"
                                  : "Gasto"
                        }
                      />
                    )}
                    <input
                      id="editor-name"
                      required
                      name="name"
                      maxLength={70}
                      placeholder={
                        resource === "entries"
                          ? "Ej: Supermercado"
                          : resource === "accounts"
                            ? "Ej: Banco principal"
                            : resource === "categories"
                              ? "Ej: Mascotas, Suscripciones"
                              : "Ej: Viaje"
                      }
                      defaultValue={row && "name" in row ? row.name : ""}
                      className="block h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 hover:border-foreground/25 focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-60"
                    />
                  </div>
                </div>
              )}

              {resource === "categories" && (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Al renombrar una categoría, se actualizan automáticamente sus
                  movimientos y presupuestos asociados.
                </p>
              )}

              {resource === "budgets" && (
                <div>
                  <label
                    htmlFor="editor-budget-amount"
                    className="block text-xs font-semibold text-muted-foreground"
                  >
                    {amountLabel} (ARS)
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <IconPicker
                      value={icon}
                      onChange={setIcon}
                      defaultIcon={Target}
                      defaultLabel="Objetivo"
                    />
                    <input
                      id="editor-budget-amount"
                      required
                      pattern={moneyPattern}
                      inputMode="decimal"
                      name="amount"
                      placeholder="0,00"
                      defaultValue={
  row && "amount" in row ? decimal(row.amount) : ""
}
                      className="block h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground tabular-nums outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 hover:border-foreground/25 focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-60"
                    />
                  </div>
                </div>
              )}

              {resource === "entries" ? (
                <>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <label className="block text-xs font-semibold text-muted-foreground">
                      {amountLabel} (ARS)
                      <input
                        required
                        pattern={moneyPattern}
                        inputMode="decimal"
                        name="amount"
                        placeholder="0,00"
                        defaultValue={
  row && "amount" in row ? decimal(row.amount) : ""
}
                        className={`${fieldClass} tabular-nums`}
                      />
                    </label>
                    <label className="block text-xs font-semibold text-muted-foreground">
                      Fecha
                      <input
                        type="date"
                        name="date"
                        required
                        defaultValue={
                          entry?.date ??
                          (today.startsWith(month) ? today : month + "-01")
                        }
                        className={`${fieldClass} tabular-nums`}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <SelectField
                      label={transfer ? "Origen" : "Cuenta"}
                      name="account"
                      required
                      defaultValue={entry?.account}
                    >
                      {accountOptions}
                    </SelectField>

                    {transfer ? (
                      <SelectField
                        label="Destino"
                        name="destination"
                        required
                        defaultValue={
                          entry?.destination ?? ledger.accounts[1]?.id
                        }
                      >
                        {accountOptions}
                      </SelectField>
                    ) : (
                      <SelectField
                        label="Categoría"
                        name="category"
                        defaultValue={
                          row && "category" in row
                            ? (row.category ?? undefined)
                            : undefined
                        }
                      >
                        {categoryOptions}
                      </SelectField>
                    )}
                  </div>
                </>
              ) : resource === "categories" ? null : (
                <>
                  {resource !== "budgets" && (
                    <label className="block text-xs font-semibold text-muted-foreground">
                      {amountLabel} (ARS)
                      <input
                        required
                        pattern={moneyPattern}
                        inputMode="decimal"
                        name="amount"
                        placeholder="0,00"
                        defaultValue={
                          row && "amount" in row
                            ? decimal(row.amount)
                            : resource === "accounts"
                              ? "0"
                              : ""
                        }
                        className={`${fieldClass} tabular-nums`}
                      />
                    </label>
                  )}

                  {resource === "budgets" && (
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div className="min-w-0">
                        {budgetOptions.length ? (
                          <SelectField
                            key={createdCategory}
                            label="Categoría"
                            name="category"
                            required
                            defaultValue={createdCategory ?? currentCategoryValue ?? ""}
                          >
                            {currentCategoryValue && !budgetOptions.includes(currentCategoryValue) && (
                              <option value="">Seleccionar categoría</option>
                            )}
                            {budgetOptions.map((name) => <option key={name}>{name}</option>)}
                          </SelectField>
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            Necesitas una categoría de gasto para crear un presupuesto.
                          </p>
                        )}
                        <button
                          type="button"
                          ref={createButton}
                          className="mt-1 inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-ink hover:underline"
                          onClick={() => {
                            setMessage("");
                            setCreatingCategory(true);
                          }}
                        >
                          <Plus size={14} aria-hidden="true" /> Crear categoría
                        </button>
                      </div>
                      <label className="block text-xs font-semibold text-muted-foreground">
                        Mes
                        <input
                          type="month"
                          required
                          name="month"
                          defaultValue={month}
                          className={`${fieldClass} tabular-nums`}
                        />
                      </label>
                    </div>
                  )}

                  {resource === "goals" && (
                    <label className="block text-xs font-semibold text-muted-foreground">
                      Ahorrado (ARS)
                      <input
                        name="saved"
                        required
                        inputMode="decimal"
                        pattern={moneyPattern}
                        defaultValue={decimal(
                          row && "saved" in row ? row.saved : 0,
                        )}
                        className={`${fieldClass} tabular-nums`}
                      />
                      <span className="mt-1 block font-normal text-muted-foreground">
                        Seguimiento manual. No modifica el saldo de tus cuentas.
                      </span>
                    </label>
                  )}
                </>
              )}
            </>
          )}
        </fieldset>
        {message && (
          <p
            role="alert"
            className="mx-5 mb-4 rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
          >
            {message}
          </p>
        )}

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border bg-card px-5 py-3.5">
          {creatingCategory ? (
            <button
              type="button"
              disabled={pending}
              onClick={backToBudget}
              className="h-10 rounded-xl px-2 text-sm font-medium hover:bg-secondary"
            >
              Volver
            </button>
          ) : row && (
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                setMessage("");
                setRemoving(!removing);
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 active:scale-[0.98] disabled:opacity-50"
            >
              {!removing && <Trash2 size={15} aria-hidden="true" />}
              {removing ? "Cancelar" : "Eliminar"}
            </button>
          )}

          <button
            type="submit"
            disabled={pending || needsCategory}
            className={
              "inline-flex h-10 min-w-[120px] items-center justify-center rounded-xl px-5 text-sm font-semibold text-white transition-all active:scale-[0.98] disabled:opacity-60 " +
              (row || creatingCategory ? "" : "w-full ") +
              (removing
                ? "bg-destructive hover:opacity-90"
                : "bg-primary hover:bg-[var(--primary-hover)]")
            }
          >
            {pending
              ? "Guardando…"
              : removing
                ? "Confirmar"
                : creatingCategory ? "Crear categoría" : "Guardar"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
