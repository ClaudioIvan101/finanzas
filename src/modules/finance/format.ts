export const sections = {
  overview: "Resumen",
  entries: "Movimientos",
  accounts: "Cuentas",
  budgets: "Presupuestos",
  categories: "Categorías",
  goals: "Metas",
} as const;

export type Section = keyof typeof sections;

export const sectionRoutes: Record<Section, string> = {
  overview: "/dashboard",
  entries: "/movimientos",
  accounts: "/cuentas",
  budgets: "/presupuestos",
  categories: "/categorias",
  goals: "/metas",
};

export const mobileSectionLabels: Record<Section, string> = {
  overview: "Resumen",
  entries: "Actividad",
  accounts: "Cuentas",
  budgets: "Límites",
  categories: "Categ.",
  goals: "Metas",
};

export const entryTypes = {
  income: "Ingreso",
  expense: "Gasto",
  transfer: "Transferencia",
} as const;

export const categoryKinds = {
  expense: "Gasto",
  income: "Ingreso",
  both: "Gasto e ingreso",
} as const;

export const actionLabels = {
  entries: "Nuevo movimiento",
  accounts: "Nueva cuenta",
  budgets: "Nuevo presupuesto",
  categories: "Nueva categoría",
  goals: "Nueva meta",
} as const;

const arsFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
});

export const money = (value: number) => arsFormatter.format(value / 100);

export function shiftMonth(month: string, delta: number) {
  const date = new Date(month + "-01T12:00:00Z");
  date.setUTCMonth(date.getUTCMonth() + delta);
  return date.toISOString().slice(0, 7);
}

export function formatMonthName(month: string) {
  const formatted = new Date(month + "-01T12:00:00Z").toLocaleDateString(
    "es-AR",
    { timeZone: "UTC", month: "long", year: "numeric" },
  );
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}
