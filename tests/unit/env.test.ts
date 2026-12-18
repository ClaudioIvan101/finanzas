import { describe, expect, it } from "vitest";
import { parseAuthEnv, parseDatabaseEnv, parseServerEnv } from "@/lib/env";

const VALID_DB_URL =
  "postgresql://user:password@ep-example-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require";
const VALID_AUTH_URL = "https://auth.example.neon.tech";
const VALID_SECRET = "12345678901234567890123456789012";

describe("env validation", () => {
  it("accepts valid database URLs", () => {
    const parsed = parseDatabaseEnv({
      DATABASE_URL: VALID_DB_URL,
      DATABASE_URL_UNPOOLED: "",
    });
    expect(parsed.DATABASE_URL).toBe(VALID_DB_URL);
    expect(parsed.DATABASE_URL_UNPOOLED).toBeUndefined();
  });

  it("rejects non-postgres DATABASE_URL", () => {
    expect(() =>
      parseDatabaseEnv({ DATABASE_URL: "mysql://user:pass@localhost/db" })
    ).toThrow(/postgres/);
  });

  it("rejects short NEON_AUTH_COOKIE_SECRET", () => {
    expect(() =>
      parseAuthEnv({
        NEON_AUTH_BASE_URL: VALID_AUTH_URL,
        NEON_AUTH_COOKIE_SECRET: "short-secret",
      })
    ).toThrow(/32 caracteres/);
  });

  it("treats empty optional integration vars as undefined", () => {
    const parsed = parseServerEnv({
      DATABASE_URL: VALID_DB_URL,
      NEON_AUTH_BASE_URL: VALID_AUTH_URL,
      NEON_AUTH_COOKIE_SECRET: VALID_SECRET,
      R2_BUCKET_NAME: "",
      MERCADOPAGO_ACCESS_TOKEN: "",
      RESEND_API_KEY: "",
      RESEND_FROM_EMAIL: "",
    });

    expect(parsed.R2_BUCKET_NAME).toBeUndefined();
    expect(parsed.MERCADOPAGO_ACCESS_TOKEN).toBeUndefined();
    expect(parsed.RESEND_API_KEY).toBeUndefined();
    expect(parsed.RESEND_FROM_EMAIL).toBeUndefined();
  });
});
