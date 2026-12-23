"use client";

import { useEffect, useRef } from "react";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Calendar,
  Pencil,
  Tag,
  Wallet,
  X,
} from "lucide-react";
import type { CategoryItem, Entry } from "../domain";
import { entryTypes, money } from "../format";
import { getFinanceIcon } from "../icons";

function formatFullDate(date: string) {
  return new Date(date + "T12:00:00Z").toLocaleDateString("es-AR", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function EntryDetailModal({
  entry,
  accounts,
  categories,
  preview = false,
  onClose,
  onEdit,
}: {
  entry: Entry;
  accounts: Record<string, string>;
  categories: CategoryItem[];
  preview?: boolean;
  onClose: () => void;
  onEdit?: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const categoryIcon = entry.category
    ? categories.find((c) => c.name === entry.category)?.icon
    : null;
  const custom = getFinanceIcon(entry.icon ?? categoryIcon);
  const Icon =
    custom?.component ??
    (entry.kind === "income"
      ? ArrowDownLeft
      : entry.kind === "expense"
        ? ArrowUpRight
        : ArrowLeftRight);

  const isIncome = entry.kind === "income";
  const sign = isIncome ? "+" : entry.kind === "expense" ? "−" : "";
  const accountLabel = entry.destination
    ? `${accounts[entry.account] ?? "—"} → ${accounts[entry.destination] ?? "—"}`
    : (accounts[entry.account] ?? "—");

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      aria-labelledby="entry-detail-title"
      className="m-auto flex w-[min(94vw,420px)] flex-col overflow-hidden rounded-2xl border border-border bg-card p-0 text-foreground shadow-[0_24px_60px_rgba(15,31,27,0.18)] backdrop:bg-foreground/30 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2
          id="entry-detail-title"
          className="text-base font-bold tracking-[-0.02em] text-foreground"
        >
          Detalle del movimiento
        </h2>
        <button
          type="button"
          aria-label="Cerrar"
          onClick={onClose}
          className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground active:scale-95"
        >
          <X size={18} />
        </button>
      </div>

      <div className="space-y-5 px-5 py-5">
        <div className="flex items-center gap-3.5">
          <span
            aria-hidden="true"
            className={`inline-flex size-12 shrink-0 items-center justify-center rounded-2xl ${
              isIncome
                ? "bg-[var(--goodbg)] text-[var(--good)]"
                : "bg-accent text-ink"
            }`}
          >
            <Icon size={22} strokeWidth={1.9} />
          </span>

          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-bold text-foreground">
              {entry.name}
            </p>
            <span className="mt-0.5 inline-flex rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {entryTypes[entry.kind]}
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-secondary/60 px-4 py-3.5">
          <span className="block text-[11px] font-semibold tracking-[0.05em] text-muted-foreground uppercase">
            Importe
          </span>
          <p
            className={`mt-1 text-2xl font-extrabold tracking-[-0.03em] tabular-nums ${
              isIncome ? "text-[var(--good)]" : "text-foreground"
            }`}
          >
            {sign}
            {money(entry.amount)}
          </p>
        </div>

        <dl className="divide-y divide-border text-sm">
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <Calendar size={15} aria-hidden="true" />
              Fecha
            </dt>
            <dd className="text-right font-semibold text-foreground tabular-nums">
              {formatFullDate(entry.date)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="flex items-center gap-2 text-muted-foreground">
              {entry.destination ? (
                <ArrowLeftRight size={15} aria-hidden="true" />
              ) : (
                <Wallet size={15} aria-hidden="true" />
              )}
              {entry.destination ? "Cuentas" : "Cuenta"}
            </dt>
            <dd className="text-right font-semibold text-foreground">
              {accountLabel}
            </dd>
          </div>

          {entry.category && (
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="flex items-center gap-2 text-muted-foreground">
                <Tag size={15} aria-hidden="true" />
                Categoría
              </dt>
              <dd>
                <span className="inline-flex rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-foreground">
                  {entry.category}
                </span>
              </dd>
            </div>
          )}
        </dl>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-3.5">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-secondary active:scale-[0.98]"
        >
          Cerrar
        </button>

        {!preview && onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition-all hover:bg-[var(--primary-hover)] active:scale-[0.98]"
          >
            <Pencil size={15} aria-hidden="true" />
            Editar
          </button>
        )}
      </div>
    </dialog>
  );
}
