"use client";

import { useState } from "react";
import { ChevronRight, RotateCcw, Search, X, type LucideIcon } from "lucide-react";
import { financeIcons, getFinanceIcon, type FinanceIconId } from "../icons";

export function IconPicker({
  name = "icon",
  value,
  onChange,
  defaultIcon: DefaultIcon,
  defaultLabel = "Predeterminado",
}: {
  name?: string;
  value: FinanceIconId | null;
  onChange: (next: FinanceIconId | null) => void;
  defaultIcon: LucideIcon;
  defaultLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = getFinanceIcon(value);
  const PreviewIcon = selected?.component ?? DefaultIcon;

  const trimmed = query.trim().toLowerCase();
  const filtered = trimmed
    ? financeIcons.filter(
        (icon) =>
          icon.label.toLowerCase().includes(trimmed) ||
          icon.keywords.toLowerCase().includes(trimmed) ||
          icon.id.includes(trimmed),
      )
    : financeIcons;

  function closePanel() {
    setOpen(false);
    setQuery("");
  }

  return (
    <div className="block text-xs font-semibold text-muted-foreground">
      <span>Icono</span>
      <input type="hidden" name={name} value={value ?? ""} />

      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="mt-1.5 flex h-10 w-full items-center justify-between gap-2.5 rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground outline-none transition-[border-color,box-shadow] hover:border-foreground/25 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-accent text-ink">
            <PreviewIcon size={14} strokeWidth={2} />
          </span>
          <span className="truncate">
            {selected ? selected.label : defaultLabel}
          </span>
          {!selected && (
            <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              Auto
            </span>
          )}
        </span>
        <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground">
          Cambiar
          <ChevronRight size={14} aria-hidden="true" />
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Biblioteca de iconos"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              closePanel();
            }
          }}
          className="fixed inset-0 z-50 m-auto flex h-fit max-h-[86dvh] w-[min(94vw,460px)] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_60px_rgba(15,31,27,0.2)]"
        >
          <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-3.5">
            <h3 className="text-base font-bold tracking-[-0.02em] text-foreground">
              Elegir icono
            </h3>
            <button
              type="button"
              aria-label="Cerrar biblioteca de iconos"
              onClick={closePanel}
              className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground active:scale-95"
            >
              <X size={17} />
            </button>
          </div>

          <div className="shrink-0 border-b border-border px-5 py-3">
            <div className="relative">
              <Search
                size={15}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar icono (ej: café, banco, auto)…"
                aria-label="Buscar icono"
                className="block h-9 w-full rounded-xl border border-input bg-background pr-3 pl-9 text-sm font-medium text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            {filtered.length ? (
              <div
                role="listbox"
                aria-label="Iconos disponibles"
                className="grid grid-cols-6 gap-2 sm:grid-cols-8"
              >
                {filtered.map((icon) => {
                  const Icon = icon.component;
                  const active = icon.id === value;
                  return (
                    <button
                      key={icon.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      title={icon.label}
                      aria-label={icon.label}
                      onClick={() => {
                        onChange(icon.id);
                        closePanel();
                      }}
                      className={`inline-flex aspect-square items-center justify-center rounded-xl border transition-all active:scale-95 ${
                        active
                          ? "border-primary bg-accent text-ink"
                          : "border-transparent bg-secondary/50 text-foreground/80 hover:border-border hover:bg-secondary hover:text-foreground"
                      }`}
                    >
                      <Icon size={18} strokeWidth={1.9} />
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="py-10 text-center text-sm font-normal text-muted-foreground">
                No encontramos iconos para “{query}”.
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border bg-card px-5 py-3">
            <span className="flex min-w-0 items-center gap-2 text-xs font-medium text-muted-foreground">
              <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-accent text-ink">
                <PreviewIcon size={13} strokeWidth={2} />
              </span>
              <span className="truncate">
                Actual: {selected ? selected.label : defaultLabel}
              </span>
            </span>

            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange(null);
                  closePanel();
                }}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-input bg-background px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-secondary active:scale-95"
              >
                <RotateCcw size={12} aria-hidden="true" />
                Usar predeterminado
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
