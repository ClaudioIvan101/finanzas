# MiSaaS — Finanzas personales

Aplicación SaaS de finanzas personales construida con Next.js (App Router), TypeScript, Tailwind CSS, daisyUI, Neon PostgreSQL, Drizzle ORM, Neon Auth y Zod, preparada para desplegarse en Railway.

## Stack principal

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, daisyUI 5
- **Backend / Validación:** Route Handlers, Server Actions, Neon Auth (`@neon/auth`), Zod 4
- **Base de datos:** Neon PostgreSQL (`@neondatabase/serverless`), Drizzle ORM, Drizzle Kit
- **Integraciones previstas (SDKs instalados, pendientes de implementar):** Cloudflare R2 (`@aws-sdk/client-s3`), Mercado Pago, Resend
- **Testing:** Vitest (unit/integración), Playwright (E2E)
- **Infraestructura:** Railway, GitHub Actions CI

> **Nota:** Sentry y PostHog quedan fuera en esta etapa inicial.

## Requisitos

- Node.js `>=20.19.0` (recomendado Node `22`, definido en `.nvmrc`)
- npm

## Configuración local

1. Instalá dependencias:
   ```bash
   npm ci
   ```
2. Copiá el archivo de variables de entorno de ejemplo y completá los valores reales:
   ```bash
   cp .env.example .env.local
   ```
3. Generá y aplicá migraciones en tu base de datos de desarrollo (Neon):
   ```bash
   npm run db:generate
   npm run db:migrate
   ```
4. Levantá el servidor de desarrollo:
   ```bash
   npm run dev
   ```

## Scripts disponibles

| Script | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Inicia el servidor compilado |
| `npm run typecheck` | Verificación estricta de TypeScript (`tsc --noEmit`) |
| `npm run lint` | Análisis estático con ESLint |
| `npm run test` | Ejecuta pruebas unitarias con Vitest |
| `npm run test:watch` | Vitest en modo watch |
| `npm run test:e2e` | Ejecuta pruebas E2E con Playwright |
| `npm run db:generate` | Genera migraciones Drizzle a partir de `src/db/schema.ts` |
| `npm run db:migrate` | Aplica migraciones pendientes |
| `npm run db:push` | Sincroniza el esquema directamente (solo desarrollo) |
| `npm run db:studio` | Abre Drizzle Studio |

## Despliegue en Railway

1. Conectá este repositorio de GitHub a un proyecto en Railway.
2. Configurá las variables listadas en `.env.example` (mínimo `DATABASE_URL`, `NEON_AUTH_BASE_URL` y `NEON_AUTH_COOKIE_SECRET`).
3. El archivo `railway.toml` ya configura el health check en `/api/health` y la política de reinicio.
4. Ejecutá migraciones de producción de forma controlada (`npm run db:migrate`) usando `DATABASE_URL_UNPOOLED` (o `DATABASE_URL`).
5. Si en el futuro escalás a múltiples réplicas en Railway con `cacheComponents: true`, configurá un `cacheHandler` / `cacheHandlers` compartido en `next.config.ts`.

## Seguridad para datos financieros

- Almacenar montos en unidad mínima entera (centavos) o `numeric(14, 2)` en PostgreSQL; nunca usar `float`.
- Usar transacciones atómicas (`getDb().transaction(...)`) para transferencias y actualizaciones de saldo.
- Verificar `requireUser()` al inicio de cada Route Handler o Server Action privada y filtrar siempre por `userId`.
- Usar claves de idempotencia (`unique`) en movimientos y webhooks.
- Verificar firma HMAC y re-consultar la API oficial de Mercado Pago antes de activar suscripciones.
