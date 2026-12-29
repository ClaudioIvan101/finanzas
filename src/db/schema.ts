import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  date,
  foreignKey,
  index,
  pgTable,
  primaryKey,
  text,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import type { Category, CategoryKind, Entry } from "../modules/finance/domain";
import type { FinanceIconId } from "../modules/finance/icons";
import type { IconColor } from "../modules/finance/icon-colors";

const money = (name: string) => bigint(name, { mode: "number" }).notNull();
function fields() {
  return {
    userId: text("user_id").notNull(),
    id: uuid("id").notNull(),
    amount: money("amount"),
  };
}

export const accounts = pgTable(
  "accounts",
  { ...fields(), name: text("name").notNull(), icon: text("icon").$type<FinanceIconId>() },
  (t) => [
    primaryKey({ columns: [t.userId, t.id] }),
    unique().on(t.userId, t.name),
  ],
);

// Una sola fila representa ambas partes de una transferencia.
export const entries = pgTable(
  "entries",
  {
    ...fields(),
    name: text("name").notNull(),
    kind: text("kind").$type<Entry["kind"]>().notNull(),
    category: text("category").$type<Category>(),
    account: uuid("account").notNull(),
    destination: uuid("destination"),
    date: date("date").notNull(),
    icon: text("icon").$type<FinanceIconId>(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.id] }),
    index("entries_by_date").on(t.userId, t.date),
    foreignKey({
      columns: [t.userId, t.account],
      foreignColumns: [accounts.userId, accounts.id],
    }),
    foreignKey({
      columns: [t.userId, t.destination],
      foreignColumns: [accounts.userId, accounts.id],
    }),
    check("entry_positive", sql`${t.amount} > 0`),
    check(
      "entry_kind",
      sql`(${t.kind} = 'transfer' and ${t.destination} is not null and ${t.account} <> ${t.destination} and ${t.category} is null)
 or (${t.kind} in ('expense','income') and ${t.destination} is null and ${t.category} is not null)`,
    ),
  ],
);

export const budgets = pgTable(
  "budgets",
  {
    ...fields(),
    month: text("month").notNull(),
    category: text("category").$type<Category>().notNull(),
    icon: text("icon").$type<FinanceIconId>(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.id] }),
    unique().on(t.userId, t.month, t.category),
    check("budget_positive", sql`${t.amount} > 0`),
  ],
);

export const goals = pgTable(
  "goals",
  { ...fields(), name: text("name").notNull(), saved: money("saved") },
  (t) => [
    primaryKey({ columns: [t.userId, t.id] }),
    check("goal_amounts", sql`${t.amount} > 0 and ${t.saved} >= 0`),
  ],
);

export const categories = pgTable(
  "categories",
  {
    userId: text("user_id").notNull(),
    id: uuid("id").notNull(),
    name: text("name").notNull(),
    kind: text("kind").$type<CategoryKind>().notNull(),
    color: text("color").$type<IconColor>(),
    icon: text("icon").$type<FinanceIconId>(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.id] }),
    unique().on(t.userId, t.name),
    check("category_kind", sql`${t.kind} in ('expense', 'income', 'both')`),
  ],
);
