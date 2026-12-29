"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Search, type LucideIcon } from "lucide-react";
import { iconColors, iconStyle, palette, type IconColor } from "../icon-colors";
import { financeIcons, getFinanceIcon, type FinanceIconId } from "../icons";

export function IconPicker({
  name = "icon",
  value,
  onChange,
  defaultIcon: DefaultIcon,
  defaultLabel = "Predeterminado",
  initialColor,
}: {
  name?: string;
  value: FinanceIconId | null;
  onChange: (next: FinanceIconId | null) => void;
  defaultIcon: LucideIcon;
  defaultLabel?: string;
  initialColor?: IconColor | null;
}) {
  const [color, setColor] = useState(initialColor);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setQuery("");
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        setQuery("");
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open]);

  function closePopover() {
    setOpen(false);
    setQuery("");
  }

  return (
    <div ref={containerRef} className="relative shrink-0">
      <input type="hidden" name={name} value={value ?? ""} />
      {color && <input type="hidden" name="color" value={color} />}

      <button
        type="button"
        aria-haspopup="dialog"
        style={iconStyle(color)}
        aria-expanded={open}
        title={`Icono: ${selected ? selected.label : defaultLabel} (clic para cambiar)`}
        aria-label={`Elegir icono (actual: ${selected ? selected.label : defaultLabel})`}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex size-10 items-center justify-center rounded-xl border outline-none transition-[border-color,background-color,box-shadow,transform] active:scale-95 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15 ${
          open
            ? "border-primary bg-accent text-ink ring-2 ring-primary/15"
            : "border-input bg-accent/70 text-ink hover:border-primary/50 hover:bg-accent"
        }`}
      >
        <PreviewIcon size={18} strokeWidth={2} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Biblioteca de iconos"
          className="absolute top-[calc(100%+8px)] left-0 z-30 max-h-[40dvh] w-[min(340px,calc(94vw-44px))] overflow-y-auto rounded-2xl border border-border bg-card p-3 shadow-[0_16px_40px_rgba(15,31,27,0.18)]"
        >
          <div className="mb-2.5 flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                size={14}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="search"
                autoFocus
                value={query}
                onKeyDown={(event) => {
                  if (event.key === "Enter") event.preventDefault();
                }}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar iconos"
                aria-label="Buscar iconos"
                className="block h-8 w-full rounded-lg border border-input bg-background pr-2.5 pl-8 text-xs font-medium text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>

            <button
              type="button"
              disabled={!value}
              onClick={() => {
                onChange(null);
                closePopover();
              }}
              className="inline-flex h-8 shrink-0 items-center rounded-lg border border-input bg-background px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-secondary active:scale-95 disabled:opacity-45"
            >
              Borrar
            </button>
          </div>

          {initialColor !== undefined && (
            <div role="group" aria-label="Color del icono" className="mb-2 grid grid-cols-8 gap-1">
              {iconColors.map((tone) => (
                <button
                  key={tone}
                  type="button"
                  title={palette[tone].label}
                  aria-label={palette[tone].label}
                  aria-pressed={color === tone}
                  className="grid aspect-square place-items-center rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
                  onClick={() => setColor(tone)}
                >
                  <span
                    style={{ backgroundColor: palette[tone].swatch }}
                    className="grid size-6 place-items-center rounded-full border border-black/10 text-black"
                  >
                    {color === tone && <Check size={15} strokeWidth={3} />}
                  </span>
                </button>
              ))}
            </div>
          )}

          {filtered.length ? (
            <div
              role="listbox"
              aria-label="Iconos disponibles"
              className="grid max-h-48 grid-cols-8 gap-1 overflow-y-auto"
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
                    style={iconStyle(color, active)}
                    title={icon.label}
                    aria-label={icon.label}
                    onClick={() => {
                      onChange(icon.id);
                      closePopover();
                    }}
                    className={`inline-flex aspect-square items-center justify-center rounded-lg border transition-colors ${
                      active
                        ? "border-primary/40 bg-accent text-ink"
                        : "border-transparent text-foreground/75 hover:bg-secondary hover:text-ink"
                    }`}
                  >
                    <Icon size={17} strokeWidth={1.9} />
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="py-5 text-center text-xs font-normal text-muted-foreground">
              Sin resultados para “{query}”.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
