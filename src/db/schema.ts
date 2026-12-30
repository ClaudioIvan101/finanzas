import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  date,
  foreignKey,
  index,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { Category, CategoryKind, Entry } from "../modules/finance/domain";
import type { FinanceIconId } from "../modules/finance/icons";
import type { IconColor } from "../modules/finance/icon-colors";
import type { PendingEntry } from "../modules/telegram/commands";

export const telegramLinks = pgTable("telegram_links", {
  userId: text("user_id").notNull(),
  botKey: text("bot_key").notNull().default("official"),
  botUsername: text("bot_username"),
  secretHash: text("secret_hash"),
  chatId: bigint("chat_id", { mode: "number" }),
  tokenHash: text("token_hash").unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  lastMessageId: bigint("last_message_id", { mode: "number" }).notNull().default(0),
  pending: jsonb("pending").$type<PendingEntry>(),
}, (t) => [
  primaryKey({ columns: [t.userId, t.botKey] }),
  unique().on(t.botKey, t.chatId),
  uniqueIndex("telegram_personal_owner").on(t.userId).where(sql`${t.botKey} <> 'official'`),
  uniqueIndex("telegram_personal_bot").on(t.botKey).where(sql`${t.botKey} <> 'official'`),
  check("telegram_bot_identity", sql`
    (${t.botKey} = 'official' and ${t.botUsername} is null and ${t.secretHash} is null)
    or (${t.botKey} <> 'official' and ${t.botUsername} is not null and ${t.secretHash} is not null)
  `),
  check("telegram_link_state", sql`
    (${t.chatId} is null and ${t.tokenHash} is not null and ${t.expiresAt} is not null and ${t.pending} is null)
    or (${t.chatId} is not null and ${t.tokenHash} is null and ${t.expiresAt} is null)
  `),
]);

export const telegramUpdates = pgTable("telegram_updates", {
  botKey: text("bot_key").notNull().default("official"),
  updateId: bigint("update_id", { mode: "number" }).notNull(),
  receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.botKey, t.updateId] })]);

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
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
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
