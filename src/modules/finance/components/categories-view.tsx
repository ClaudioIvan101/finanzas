"use client";

import { useState } from "react";
import { Pencil, Tag } from "lucide-react";
import type { CategoryItem, CategoryKind, Entry, Resource } from "../domain";
import { categoryKinds, money } from "../format";
import { getFinanceIcon } from "../icons";
import { iconStyle } from "../icon-colors";

type KindFilter = "all" | CategoryKind;

const filterOptions: { value: KindFilter; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "expense", label: "Gastos" },
  { value: "income", label: "Ingresos" },
  { value: "both", label: "Ambos" },
];

export function CategoriesView({
  categories,
  entries,
  preview = false,
  onEdit,
}: {
  categories: CategoryItem[];
  entries: Entry[];
  preview?: boolean;
  onEdit?: (resource: Resource, id: string) => void;
}) {
  const [filter, setFilter] = useState<KindFilter>("all");

  const stats = new Map<
    string,
    { count: number; expense: number; income: number }
  >();
  for (const entry of entries) {
    if (!entry.category || entry.kind === "transfer") continue;
    const current = stats.get(entry.category) ?? {
      count: 0,
      expense: 0,
      income: 0,
    };
    current.count += 1;
    if (entry.kind === "expense") current.expense += entry.amount;
    if (entry.kind === "income") current.income += entry.amount;
    stats.set(entry.category, current);
  }

  const counts: Record<KindFilter, number> = {
    all: categories.length,
    expense: categories.filter((c) => c.kind === "expense").length,
    income: categories.filter((c) => c.kind === "income").length,
    both: categories.filter((c) => c.kind === "both").length,
  };

  const filtered =
    filter === "all"
      ? categories
      : categories.filter((category) => category.kind === filter);

  if (!categories.length) {
    return (
      <section className="rounded-[20px] border border-border bg-card p-8 text-center">
        <span
          aria-hidden="true"
          className="mx-auto mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-accent text-ink"
        >
          <Tag size={20} strokeWidth={1.9} />
        </span>
        <h2 className="text-base font-semibold text-foreground">
          Aún no tenés categorías
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Creá categorías para organizar tus ingresos, gastos y presupuestos.
        </p>
      </section>
    );
  }

  return (
    <section aria-label="Categorías" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filtrar categorías por tipo"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-secondary p-1"
        >
          {filterOptions.map((option) => {
            const active = filter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(option.value)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-all active:scale-[0.98] ${
                  active
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {option.label}
                <span
                  className={`tabular-nums ${
                    active ? "text-ink" : "text-muted-foreground/80"
                  }`}
                >
                  {counts[option.value]}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-muted-foreground tabular-nums">
          {filtered.length}{" "}
          {filtered.length === 1 ? "categoría visible" : "categorías visibles"}
        </p>
      </div>

      {filtered.length ? (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((category) => {
            const Icon = getFinanceIcon(category.icon)?.component ?? Tag;
            const summary = stats.get(category.name);
            const net = summary ? summary.income - summary.expense : 0;
            const isEmerald =
              category.kind === "income" || category.kind === "both";

            return (
              <article
                key={category.id}
                className="flex min-h-[164px] flex-col justify-between rounded-[20px] border border-border bg-card p-4 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-primary/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    style={iconStyle(category.color)}
                    aria-hidden="true"
                    className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl ${
                      isEmerald
                        ? "bg-accent text-ink"
                        : "bg-secondary text-foreground"
                    }`}
                  >
                    <Icon size={19} strokeWidth={1.9} />
                  </span>

                  {!preview && onEdit && (
                    <button
                      type="button"
                      aria-label={`Editar ${category.name}`}
                      onClick={() => onEdit("categories", category.id)}
                      className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-ink active:scale-95"
                    >
                      <Pencil size={15} />
                    </button>
                  )}
                </div>

                <div className="mt-4 min-w-0">
                  <h2
                    className="truncate text-[0.98rem] font-bold tracking-[-0.02em] text-foreground"
                    title={category.name}
                  >
                    {category.name}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                    {categoryKinds[category.kind]}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-xs">
                  {summary ? (
                    <>
                      <span
                        className={`truncate font-semibold tabular-nums ${
                          net > 0 ? "text-ink" : "text-foreground"
                        }`}
                      >
                        {net > 0 ? "+" : net < 0 ? "−" : ""}
                        {money(Math.abs(net))}
                      </span>
                      <span className="shrink-0 text-muted-foreground tabular-nums">
                        {summary.count} mov.
                      </span>
                    </>
                  ) : (
                    <span className="text-muted-foreground">
                      Sin mov. este mes
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[20px] border border-border bg-card p-8 text-center">
          <p className="text-sm font-medium text-foreground">
            No hay categorías para este filtro.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Cambiá el tipo seleccionado o creá una nueva categoría.
          </p>
        </div>
      )}
    </section>
  );
}
