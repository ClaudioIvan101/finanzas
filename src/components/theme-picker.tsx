"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useIsHydrated } from "@/components/auth/use-is-hydrated";

const modes = {
  light: { label: "Claro", icon: Sun, next: "dark" },
  dark: { label: "Oscuro", icon: Moon, next: "system" },
  system: { label: "Automático", icon: Monitor, next: "light" },
} as const;

export function ThemePicker() {
  const { theme, setTheme } = useTheme();
  const hydrated = useIsHydrated();
  const current = hydrated && (theme === "light" || theme === "dark") ? theme : "system";
  const { label, icon: Icon, next } = modes[current];
  const description = `Tema: ${label}. Cambiar a ${modes[next].label}`;

  return (
    <button
      type="button"
      title={description}
      aria-label={description}
      disabled={!hydrated}
      onClick={() => setTheme(next)}
      className="relative size-8 items-center justify-center rounded-full bg-card text-muted-foreground before:absolute before:-inset-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Icon aria-hidden size={16} />
    </button>
  );
}
