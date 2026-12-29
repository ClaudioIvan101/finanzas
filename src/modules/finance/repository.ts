import { and, count, eq, inArray, sql } from "drizzle-orm";
import { getDb, type Database } from "@/db";
import * as tables from "@/db/schema";
import type { Repository } from "./application";
import { defaultCategories, type Ledger } from "./domain";

function categoryDomainError(code: "CATEGORY_IN_USE" | "CATEGORY_LAST" | "BUDGET_CATEGORY") {
  return Object.assign(new Error(code), { cause: { code } });
}

export const financeRepository = (connect: () => Omit<Database, "$client">): Repository => ({
  async load(userId) {
    const db = connect();
    // Una sola consulta SELECT lee las 5 tablas sobre un mismo snapshot MVCC
    // atómico en PostgreSQL (1 round-trip).
    const result = await db.execute(sql`
      SELECT
        COALESCE(
          (
            SELECT json_agg(t)
            FROM (
              SELECT id, name, amount, icon
              FROM accounts
              WHERE user_id = ${userId}
              ORDER BY name
            ) t
          ),
          '[]'::json
        ) AS accounts,
        COALESCE(
          (
            SELECT json_agg(t)
            FROM (
              SELECT id, name, amount, kind, category, account, destination, date::text AS date, icon,
                     EXTRACT(EPOCH FROM updated_at) * 1000 AS "updatedAt"
              FROM entries
              WHERE user_id = ${userId}
              ORDER BY date DESC, id
            ) t
          ),
          '[]'::json
        ) AS entries,
        COALESCE(
          (
            SELECT json_agg(t)
            FROM (
              SELECT id, name, amount, saved
              FROM goals
              WHERE user_id = ${userId}
              ORDER BY name
            ) t
          ),
          '[]'::json
        ) AS goals,
        COALESCE(
          (
            SELECT json_agg(t)
            FROM (
              SELECT id, category, month, amount, icon
              FROM budgets
              WHERE user_id = ${userId}
              ORDER BY category
            ) t
          ),
          '[]'::json
        ) AS budgets,
        COALESCE(
          (
            SELECT json_agg(t)
            FROM (
              SELECT id, name, kind, icon, color
              FROM categories
              WHERE user_id = ${userId}
              ORDER BY name
            ) t
          ),
          '[]'::json
        ) AS categories
    `);

    const row = result.rows[0] as Ledger | undefined;
    let userCategories = row?.categories ?? [];

    // Primer acceso (o usuario existente tras migrar): sembrar categorías base de forma idempotente.
    if (userCategories.length === 0) {
      await db
        .insert(tables.categories)
        .values(
          defaultCategories.map((item) => ({
            userId,
            id: crypto.randomUUID(),
            name: item.name,
            kind: item.kind,
            icon: item.icon,
          })),
        )
        .onConflictDoNothing({
          target: [tables.categories.userId, tables.categories.name],
        });

      userCategories = await db
        .select({
          id: tables.categories.id,
          name: tables.categories.name,
          kind: tables.categories.kind,
          icon: tables.categories.icon,
          color: tables.categories.color,
        })
        .from(tables.categories)
        .where(eq(tables.categories.userId, userId))
        .orderBy(tables.categories.name);
    }

    return {
      accounts: row?.accounts ?? [],
      entries: row?.entries ?? [],
      goals: row?.goals ?? [],
      budgets: row?.budgets ?? [],
      categories: userCategories,
    };
  },
  async write(userId, command) {
    const db = connect();
    const { resource, action, id } = command;

    if (resource === "budgets" && action !== "delete") {
      const { category, amount, month, icon } = command;
      return db.transaction(async (tx) => {
        // Serialize with category edits so a concurrent rename cannot orphan the budget.
        const [eligible] = await tx
          .select({ id: tables.categories.id })
          .from(tables.categories)
          .where(and(
            eq(tables.categories.userId, userId),
            eq(tables.categories.name, category),
            inArray(tables.categories.kind, ["expense", "both"]),
          ))
          .for("share");
        if (!eligible) throw categoryDomainError("BUDGET_CATEGORY");

        const table = tables.budgets;
        const values = { category, amount, month, icon };
        const result = action === "create"
          ? await tx.insert(table).values({ ...values, userId, id })
              .onConflictDoNothing({ target: [table.userId, table.id] })
              .returning({ id: table.id })
          : await tx.update(table).set(values)
              .where(and(eq(table.userId, userId), eq(table.id, id)))
              .returning({ id: table.id });
        return result.length === 1;
      });
    }

    if (resource === "categories") {
      const owned = and(
        eq(tables.categories.userId, userId),
        eq(tables.categories.id, id),
      );

      if (action === "create") {
        const inserted = await db
          .insert(tables.categories)
          .values({
            userId,
            id,
            name: command.name,
            kind: command.kind,
            icon: command.icon ?? null,
            color: command.color ?? null,
          })
          .onConflictDoNothing({
            target: [tables.categories.userId, tables.categories.id],
          })
          .returning({ id: tables.categories.id });
        return inserted.length === 1;
      }

      if (action === "update") {
        return db.transaction(async (tx) => {
          const [current] = await tx
            .select({ name: tables.categories.name })
            .from(tables.categories)
            .where(owned)
            .for("update");
          if (!current) return false;

          if (command.kind === "income") {
            const [budget] = await tx.select({ id: tables.budgets.id })
              .from(tables.budgets)
              .where(and(
                eq(tables.budgets.userId, userId),
                eq(tables.budgets.category, current.name),
              )).limit(1);
            if (budget) throw categoryDomainError("BUDGET_CATEGORY");
          }

          await tx
            .update(tables.categories)
            .set({
              name: command.name,
              kind: command.kind,
              icon: command.icon ?? null,
              color: command.color,
            })
            .where(owned);

          if (current.name !== command.name) {
            await tx
              .update(tables.entries)
              .set({ category: command.name })
              .where(
                and(
                  eq(tables.entries.userId, userId),
                  eq(tables.entries.category, current.name),
                ),
              );
            await tx
              .update(tables.budgets)
              .set({ category: command.name })
              .where(
                and(
                  eq(tables.budgets.userId, userId),
                  eq(tables.budgets.category, current.name),
                ),
              );
          }
          return true;
        });
      }

      return db.transaction(async (tx) => {
        const [totalRow] = await tx
          .select({ total: count() })
          .from(tables.categories)
          .where(eq(tables.categories.userId, userId));
        if ((totalRow?.total ?? 0) <= 1) {
          throw categoryDomainError("CATEGORY_LAST");
        }

        const [current] = await tx
          .select({ name: tables.categories.name })
          .from(tables.categories)
          .where(owned)
          .for("update");
        if (!current) return false;

        const [usedEntry] = await tx
          .select({ id: tables.entries.id })
          .from(tables.entries)
          .where(
            and(
              eq(tables.entries.userId, userId),
              eq(tables.entries.category, current.name),
            ),
          )
          .limit(1);

        const [usedBudget] = await tx
          .select({ id: tables.budgets.id })
          .from(tables.budgets)
          .where(
            and(
              eq(tables.budgets.userId, userId),
              eq(tables.budgets.category, current.name),
            ),
          )
          .limit(1);

        if (usedEntry || usedBudget) {
          throw categoryDomainError("CATEGORY_IN_USE");
        }

        const deleted = await tx
          .delete(tables.categories)
          .where(owned)
          .returning({ id: tables.categories.id });
        return deleted.length === 1;
      });
    }

    const table = tables[resource];
    const owned = and(eq(table.userId, userId), eq(table.id, id));
    if (action === "create") {
      const { resource: _r, action: _a, id: _id, ...data } = command;
      void _r;
      void _a;
      void _id;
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
    const { resource: _r, action: _a, id: _id, ...data } = command;
    void _r;
    void _a;
    void _id;
    const changes = resource === "entries" ? { ...data, updatedAt: sql`now()` } : data;
    const query = db.update(table).set(changes);
    return (await query.where(owned).returning({ id: table.id })).length === 1;
  },
});

export const repository = financeRepository(getDb);
