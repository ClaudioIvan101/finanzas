import { z } from "zod";

export const databaseEnvSchema = z.object({
  DATABASE_URL: z.url().refine(
    (value) => value.startsWith("postgres://") || value.startsWith("postgresql://"),
    "DATABASE_URL debe usar el protocolo postgres:// o postgresql://"
  ),
  DATABASE_URL_UNPOOLED: z
    .url()
    .refine(
      (value) => value.startsWith("postgres://") || value.startsWith("postgresql://"),
      "DATABASE_URL_UNPOOLED debe usar el protocolo postgres:// o postgresql://"
    )
    .optional(),
});

export const authEnvSchema = z.object({
  NEON_AUTH_BASE_URL: z.url(),
  NEON_AUTH_COOKIE_SECRET: z
    .string()
    .min(32, "NEON_AUTH_COOKIE_SECRET debe tener al menos 32 caracteres"),
});

export const serverEnvSchema = databaseEnvSchema.extend(authEnvSchema.shape).extend({
  NEXT_PUBLIC_APP_URL: z.url().optional(),
  R2_ACCOUNT_ID: z.string().min(1).optional(),
  R2_ACCESS_KEY_ID: z.string().min(1).optional(),
  R2_SECRET_ACCESS_KEY: z.string().min(1).optional(),
  R2_BUCKET_NAME: z.string().min(1).optional(),
  MERCADOPAGO_ACCESS_TOKEN: z.string().min(1).optional(),
  MERCADOPAGO_WEBHOOK_SECRET: z.string().min(1).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  RESEND_FROM_EMAIL: z.email().optional(),
});

export type DatabaseEnv = z.infer<typeof databaseEnvSchema>;
export type AuthEnv = z.infer<typeof authEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

function emptyToUndefined(value: string | undefined): string | undefined {
  return value === "" ? undefined : value;
}

function normalizeEnv(raw: Record<string, string | undefined>) {
  return Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [key, emptyToUndefined(value)])
  );
}

export function parseDatabaseEnv(raw: Record<string, string | undefined>): DatabaseEnv {
  return databaseEnvSchema.parse(normalizeEnv(raw));
}

export function parseAuthEnv(raw: Record<string, string | undefined>): AuthEnv {
  return authEnvSchema.parse(normalizeEnv(raw));
}

export function parseServerEnv(raw: Record<string, string | undefined>): ServerEnv {
  return serverEnvSchema.parse(normalizeEnv(raw));
}

export function getDatabaseEnv(): DatabaseEnv {
  return parseDatabaseEnv(process.env);
}

export function getAuthEnv(): AuthEnv {
  return parseAuthEnv(process.env);
}

export function getServerEnv(): ServerEnv {
  return parseServerEnv(process.env);
}
