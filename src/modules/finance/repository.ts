import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import * as tables from "@/db/schema";
import type { Repository } from "./application";
import type { Ledger } from "./domain";

export const repository: Repository = {
  async load(userId) {
    // Una sola consulta SELECT lee las 4 tablas sobre un mismo snapshot MVCC
    // atómico en PostgreSQL (1 round-trip en lugar de 6 con BEGIN/4 SELECT/COMMIT).
    const result = await getDb().execute(sql`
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
              SELECT id, name, amount, kind, category, account, destination, date::text AS date, icon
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
        ) AS budgets
    `);

    const row = result.rows[0] as Ledger | undefined;
    return {
      accounts: row?.accounts ?? [],
      entries: row?.entries ?? [],
      goals: row?.goals ?? [],
      budgets: row?.budgets ?? [],
    };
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
