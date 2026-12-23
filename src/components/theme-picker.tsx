"use client";

import { Moon, SunMedium } from "lucide-react";
import { useTheme } from "next-themes";
import { useIsHydrated } from "@/components/auth/use-is-hydrated";

export function ThemePicker() {
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useIsHydrated();
  const isDark = hydrated && resolvedTheme === "dark";
  const next = isDark ? "light" : "dark";
  const description = isDark
    ? "Tema oscuro. Cambiar a modo claro"
    : "Tema claro. Cambiar a modo oscuro";

  return (
    <button
      type="button"
      title={description}
      aria-label={description}
      aria-pressed={isDark}
      disabled={!hydrated}
      onClick={() => setTheme(next)}
      className="relative inline-flex size-10 min-h-10 min-w-10 shrink-0 aspect-square items-center justify-center rounded-full border border-border bg-card p-0 text-foreground/75 outline-none transition-[background-color,color,border-color,transform,box-shadow] duration-200 hover:border-primary/40 hover:bg-accent hover:text-ink active:scale-95 disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-ring/35"
    >
      {isDark ? (
        <SunMedium aria-hidden size={18} strokeWidth={2} />
      ) : (
        <Moon aria-hidden size={17} strokeWidth={2} />
      )}
    </button>
  );
}
