/**
 * Esquema de base de datos (Drizzle ORM + PostgreSQL).
 *
 * Convenciones obligatorias para datos financieros:
 * - Guardar montos como enteros en unidad mínima (centavos) o numeric(14, 2);
 *   nunca usar float/doublePrecision para dinero.
 * - Incluir `userId` indexado en toda tabla de dominio para aislar datos por usuario.
 * - Agregar índices `unique` en claves de idempotencia para movimientos y webhooks.
 */

export {};
