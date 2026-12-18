import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { getDatabaseEnv } from "@/lib/env";
import * as schema from "./schema";

export type Database = ReturnType<typeof createDb>;

function createDb(connectionString: string) {
  const pool = new Pool({ connectionString });
  // Driver neon-serverless (WebSocket Pool): soporta db.transaction() atómicas
  // para movimientos financieros.
  return drizzle({ client: pool, schema });
}

const globalForDb = globalThis as unknown as {
  __misaasDb?: Database;
};

export function getDb(): Database {
  if (!globalForDb.__misaasDb) {
    const { DATABASE_URL } = getDatabaseEnv();
    globalForDb.__misaasDb = createDb(DATABASE_URL);
  }
  return globalForDb.__misaasDb;
}
