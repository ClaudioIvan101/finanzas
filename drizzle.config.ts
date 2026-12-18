import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Next.js suele usar .env.local en desarrollo; luego cae a .env.
config({ path: ".env.local" });
config();

export default defineConfig({
  out: "./drizzle",
  schema: "./src/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "",
  },
  strict: true,
  verbose: true,
});
