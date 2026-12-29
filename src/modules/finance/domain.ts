import type { FinanceIconId } from "./icons";
import type { IconColor } from "./icon-colors";

export type CategoryKind = "expense" | "income" | "both";
export type Category = string;
export type CategoryItem = {
  id: string;
  name: string;
  kind: CategoryKind;
  icon?: FinanceIconId | null;
  color?: IconColor | null;
};

export function budgetCategories(categories: CategoryItem[], created?: string) {
  const names = categories.filter((item) => item.kind !== "income").map((item) => item.name);
  if (created && !categories.some((item) => item.name === created)) names.push(created);
  return names;
}

export const defaultCategories: ReadonlyArray<{
  name: string;
  kind: CategoryKind;
  icon: FinanceIconId;
}> = [
  { name: "Comida", kind: "expense", icon: "utensils" },
  { name: "Vivienda", kind: "expense", icon: "home" },
  { name: "Transporte", kind: "expense", icon: "bus" },
  { name: "Salud", kind: "expense", icon: "heart-pulse" },
  { name: "Ocio", kind: "expense", icon: "gamepad-2" },
  { name: "Educación", kind: "expense", icon: "graduation-cap" },
  { name: "Servicios", kind: "expense", icon: "zap" },
  { name: "Compras", kind: "expense", icon: "shopping-bag" },
  { name: "Sueldo", kind: "income", icon: "badge-dollar-sign" },
  { name: "Otros", kind: "both", icon: "tag" },
];

export const categories = defaultCategories.map((c) => c.name);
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
  updatedAt?: number;
  kind: "income" | "expense" | "transfer";
  category: Category | null;
};
export function recentEntries(entries: readonly Entry[]) {
  return [...entries]
    .sort((a, b) =>
      (b.updatedAt ?? 0) - (a.updatedAt ?? 0) ||
      b.date.localeCompare(a.date) ||
      a.id.localeCompare(b.id),
    )
    .slice(0, 5);
}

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
  categories: CategoryItem[];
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
  const spending: Record<string, number> = {};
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
