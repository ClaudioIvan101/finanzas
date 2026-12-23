import type { FinanceIconId } from "./icons";

export const categories = [
  "Comida",
  "Vivienda",
  "Transporte",
  "Salud",
  "Ocio",
  "Educación",
  "Servicios",
  "Compras",
  "Sueldo",
  "Otros",
] as const;
export type Category = (typeof categories)[number];
export type Account = {
  id: string;
  name: string;
  amount: number;
  icon?: FinanceIconId | null;
};
export type Entry = Account & {
  account: string;
  destination: string | null;
  date: string;
  kind: "income" | "expense" | "transfer";
  category: Category | null;
};
export type Ledger = {
  accounts: Account[];
  entries: Entry[];
  budgets: {
    id: string;
    category: Category;
    month: string;
    amount: number;
    icon?: FinanceIconId | null;
  }[];
  goals: (Account & { saved: number })[];
};
export type Resource = keyof Ledger;

function add(a: number, b: number) {
  const result = a + b;
  if (!Number.isSafeInteger(result))
    throw new RangeError("Amount exceeds exact precision");
  return result;
}

export function summarize(ledger: Ledger, month: string, through?: string) {
  const balances: Record<string, number> = Object.fromEntries(
    ledger.accounts.map((x) => [x.id, x.amount]),
  );
  const spending: Partial<Record<Category, number>> = {};
  let income = 0,
    expense = 0;
  const entries: Entry[] = [];
  for (const item of ledger.entries) {
    const { kind, account, destination, amount, category, date } = item;
    if (date.slice(0, 7) > month || (through && date > through)) continue;
    balances[account] = add(
      balances[account] ?? 0,
      kind === "income" ? amount : -amount,
    );
    if (destination)
      balances[destination] = add(balances[destination] ?? 0, amount);
    if (!date.startsWith(month)) continue;
    entries.push(item);
    if (kind === "income") income = add(income, amount);
    if (kind === "expense" && category) {
      expense = add(expense, amount);
      spending[category] = add(spending[category] ?? 0, amount);
    }
  }
  const total = Object.values(balances).reduce(add, 0);
  return {
    balances,
    spending,
    total,
    income,
    expense,
    entries,
    budgets: ledger.budgets.filter((b) => b.month === month),
  };
}
