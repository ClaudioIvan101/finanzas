"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Eye,
  Wallet,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Account, CategoryItem, Entry, Resource } from "../domain";
import { entryTypes, money, sectionRoutes } from "../format";
import { getFinanceIcon } from "../icons";
import { iconStyle } from "../icon-colors";
import { EntryDetailModal } from "./entry-detail-modal";

function formatShortDate(date: string) {
  return new Date(date + "T12:00:00Z")
    .toLocaleDateString("es-AR", {
      timeZone: "UTC",
      day: "numeric",
      month: "short",
    })
    .replace(".", "");
}

export function RecentEntriesTable({
  entries,
  accounts,
  accountIcons,
  categories = [],
  preview = false,
  onEdit,
  onViewAllEntries,
}: {
  entries: Entry[];
  accounts: Record<string, string>;
  accountIcons: Record<string, Account["icon"]>;
  categories?: CategoryItem[];
  preview?: boolean;
  onEdit?: (resource: Resource, id: string) => void;
  onViewAllEntries?: () => void;
}) {
  const [selectedEntry, setSelectedEntry] = useState<Entry | null>(null);

  const categoryIcons = new Map(
    categories.map((category) => [category.name, category]),
  );

  return (
    <>
      <section className="overflow-hidden rounded-[22px] border border-border bg-card">
        <div className="flex items-start justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-base font-bold tracking-[-0.02em] text-foreground">
              Últimos movimientos
            </h2>
            <p className="mt-0.5 text-xs font-medium text-muted-foreground">
              Tu actividad financiera reciente
            </p>
          </div>

          {preview ? (
            <button
              type="button"
              onClick={onViewAllEntries}
              className="group inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-ink transition-colors hover:bg-accent active:scale-95"
            >
              Ver todos
              <ArrowRight
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </button>
          ) : (
            <Link
              href={sectionRoutes.entries}
              className="group inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-ink transition-colors hover:bg-accent active:scale-95"
            >
              Ver todos
              <ArrowRight
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          )}
        </div>

        {!entries.length ? (
          <p className="border-t border-border px-6 py-10 text-center text-sm text-muted-foreground">
            No hay movimientos para este mes.
          </p>
        ) : (
          <Table className="table-fixed sm:table-auto">
            <TableHeader className="bg-secondary/45">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[62%] pl-4 pr-2 sm:w-auto sm:px-4 sm:pl-6">
                  Movimiento
                </TableHead>
                <TableHead className="hidden sm:table-cell">Categoría</TableHead>
                <TableHead className="hidden md:table-cell">Cuenta</TableHead>
                <TableHead className="w-[38%] pl-2 pr-4 text-right sm:w-auto sm:px-4">
                  Importe
                </TableHead>
                <TableHead className="hidden w-12 pr-6 sm:table-cell">
                  <span className="sr-only">Detalles</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => {
                const category = entry.category ? categoryIcons.get(entry.category) : null;
                const CategoryIcon = getFinanceIcon(category?.icon)?.component;
                const AccountIcon = getFinanceIcon(accountIcons[entry.account])?.component ?? Wallet;
                const custom = getFinanceIcon(entry.icon) ?? getFinanceIcon(category?.icon);
                const Icon =
                  custom?.component ??
                  (entry.kind === "income"
                    ? ArrowDownLeft
                    : entry.kind === "expense"
                      ? ArrowUpRight
                      : ArrowLeftRight);
                const isIncome = entry.kind === "income";
                const sign = isIncome
                  ? "+"
                  : entry.kind === "expense"
                    ? "−"
                    : "";
                const accountText = entry.destination
                  ? `${accounts[entry.account] ?? "—"} → ${accounts[entry.destination] ?? "—"}`
                  : (accounts[entry.account] ?? "—");

                return (
                  <TableRow
                    key={entry.id}
                    className="group/row cursor-pointer"
                    onClick={() => setSelectedEntry(entry)}
                  >
                    <TableCell className="whitespace-normal pl-4 pr-2 sm:whitespace-nowrap sm:px-4 sm:pl-6">
                      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                        <span
                          style={iconStyle(category?.color)}
                          aria-hidden="true"
                          title={custom?.label ?? entryTypes[entry.kind]}
                          className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl sm:size-10 ${
                            isIncome
                              ? "bg-[var(--goodbg)] text-[var(--good)]"
                              : "bg-accent text-ink"
                          }`}
                        >
                          <Icon size={17} strokeWidth={1.9} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-semibold text-foreground sm:text-sm">
                            {entry.name}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] font-medium text-muted-foreground sm:text-xs">
                            {formatShortDate(entry.date)}
                            <span className="sm:hidden">
                              {" "}
                              · {entry.category ?? entryTypes[entry.kind]}
                            </span>
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="hidden sm:table-cell">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground">
                        {CategoryIcon && (
                          <CategoryIcon size={14} aria-hidden="true" style={iconStyle(category?.color, false)} />
                        )}
                        {entry.category ?? entryTypes[entry.kind]}
                      </span>
                    </TableCell>

                    <TableCell className="hidden md:table-cell">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        {entry.destination ? (
                          <ArrowLeftRight
                            size={14}
                            aria-hidden="true"
                            className="shrink-0 text-ink"
                          />
                        ) : (
                          <AccountIcon
                            size={14}
                            aria-hidden="true"
                            className="shrink-0 text-ink"
                          />
                        )}
                        <span className="truncate">{accountText}</span>
                      </span>
                    </TableCell>

                    <TableCell className="pl-2 pr-4 text-right sm:px-4">
                      <span
                        className={`text-[13px] font-bold tabular-nums sm:text-sm ${
                          isIncome ? "text-[var(--good)]" : "text-foreground"
                        }`}
                      >
                        {sign}
                        {money(entry.amount)}
                      </span>
                    </TableCell>

                    <TableCell
                      className="hidden pr-6 text-right sm:table-cell"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <button
                        type="button"
                        aria-label={`Ver detalles de ${entry.name}`}
                        title="Ver detalles"
                        onClick={() => setSelectedEntry(entry)}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-ink active:scale-95"
                      >
                        <Eye size={16} />
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </section>

      {selectedEntry && (
        <EntryDetailModal
          entry={selectedEntry}
          accounts={accounts}
          categories={categories}
          preview={preview}
          onClose={() => setSelectedEntry(null)}
          onEdit={
            !preview && onEdit
              ? () => {
                  const id = selectedEntry.id;
                  setSelectedEntry(null);
                  onEdit("entries", id);
                }
              : undefined
          }
        />
      )}
    </>
  );
}
