import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as tables from "@/db/schema";
import type { Repository } from "./application";

export const repository: Repository = {
  async load(userId) {
    const { accounts, entries, budgets, goals } = tables;
    return getDb().transaction(
      async (tx) => ({
        accounts: await tx
          .select()
          .from(accounts)
          .where(eq(accounts.userId, userId))
          .orderBy(accounts.name),
        entries: await tx
          .select()
          .from(entries)
          .where(eq(entries.userId, userId))
          .orderBy(desc(entries.date), entries.id),
        goals: await tx
          .select()
          .from(goals)
          .where(eq(goals.userId, userId))
          .orderBy(goals.name),
        budgets: await tx
          .select()
          .from(budgets)
          .where(eq(budgets.userId, userId))
          .orderBy(budgets.category),
      }),
      { isolationLevel: "repeatable read", accessMode: "read only" },
    );
  },
  async write(userId, command) {
    const db = getDb();
    const { resource, action, id, ...data } = command;
    const table = tables[resource];
    const owned = and(eq(table.userId, userId), eq(table.id, id));
    if (action === "create") {
      const row = { ...data, userId, id, amount: command.amount };
      const inserted = await db
        .insert(table)
        .values(row)
        .onConflictDoNothing({ target: [table.userId, table.id] })
        .returning({ id: table.id });
      return inserted.length === 1;
    }
    if (action === "delete")
      return (
        (await db.delete(table).where(owned).returning({ id: table.id }))
          .length === 1
      );
    const query = db.update(table).set(data);
    return (await query.where(owned).returning({ id: table.id })).length === 1;
  },
};
