import type { Ledger } from "@/modules/finance/domain";

type Draft = {
  kind: "income" | "expense";
  amount: string;
  category: string;
  account?: string;
  name?: string;
};

export type PendingEntry = Required<Draft> & {
  code: string;
  accountId: string;
  categoryId: string;
  date: string;
  expires: number;
};

export const help = [
  "Consultas: /saldo, /gastos, /cuentas y /categorias.",
  "Para registrar un movimiento de hoy, escribí el importe en pesos, la categoría y la cuenta. Podés agregar un detalle al final.",
  "/gasto 8.500,50 Comida | Efectivo | Almuerzo",
  "/ingreso 150000 Sueldo | Banco",
  "También podés escribir: Gasté $ 850 en Comida con Efectivo.",
  "Revisá la vista previa y tocá el comando de confirmación. Para descartarla: /cancelar.",
].join("\n");

export function normalize(value: string) {
  return value.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function parseEntry(text: string): Draft | null {
  if (text.length > 300 || /[\r\n]/.test(text)) return null;
  const match = /^\/?(gasto|gasté|gaste|pagué|pague|compré|compre|ingreso|cobré|cobre|recibí|recibi)\s+(?:ars\s*)?\$?\s*([\d.,]+)\s+(?:en\s+|de\s+)?(.+)$/iu.exec(text);
  if (!match) return null;
  const [, verb, raw, detail] = match;
  if (!verb || !raw || !detail || !/^(?:\d{1,11}|\d{1,3}(?:\.\d{3}){1,3})(?:,\d{1,2})?$/.test(raw)) return null;
  const amount = raw.replaceAll(".", "");
  if (!/[1-9]/.test(amount) || !/^\d{1,11}(?:,\d{1,2})?$/.test(amount)) return null;
  const parts = detail.split(detail.includes("|") ? "|" : /\s+con\s+/i).map((part) => part.trim());
  const [category, account, name] = parts;
  if (!category || parts.length > 3 || parts.some((part) => !part || part.length > 70)) return null;
  const kind = /^(ingreso|cobre|recibi)$/.test(normalize(verb)) ? "income" : "expense";
  return { kind, amount, category, account, name };
}

function matchName<T extends { name: string }>(items: T[], name?: string) {
  const matches = name ? items.filter((item) => normalize(item.name) === normalize(name)) : items;
  return matches.length === 1 ? matches[0] : undefined;
}

export function names(items: { name: string }[]) {
  return items.map((item) => item.name).join(" · ").slice(0, 3000) || "Ninguna";
}

export function resolveEntry(draft: Draft, ledger: Ledger) {
  const account = matchName(ledger.accounts, draft.account);
  if (!account) return ledger.accounts.length
    ? "Reenviá el movimiento con una cuenta al final, separada por |. Cuentas: " + names(ledger.accounts)
    : "Creá una cuenta en Finanstly antes de registrar movimientos.";
  const eligible = ledger.categories.filter((item) => item.kind === draft.kind || item.kind === "both");
  const category = matchName(eligible, draft.category);
  if (!category) return "Reenviá el movimiento con una categoría válida: " + names(eligible);
  return {
    ...draft, account: account.name, accountId: account.id,
    category: category.name, categoryId: category.id, name: draft.name ?? category.name,
  };
}
