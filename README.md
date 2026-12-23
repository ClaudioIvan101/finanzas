# Finanstly — Finanzas personales

Aplicación SaaS de finanzas personales construida con Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Neon PostgreSQL, Drizzle ORM, Neon Auth, Better Auth UI y Zod, lista para desplegarse como monolito full-stack (frontend + backend) en Vercel.

## Stack principal

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Better Auth UI
- **Backend / Validación:** Route Handlers, Server Actions, Neon Auth (`@neon/auth`), Zod 4
- **Base de datos:** Neon PostgreSQL (`@neondatabase/serverless`), Drizzle ORM, Drizzle Kit
- **Integraciones previstas (SDKs instalados, pendientes de implementar):** Cloudflare R2 (`@aws-sdk/client-s3`), Mercado Pago, Resend
- **Testing:** Vitest (unit/integración), Playwright (E2E)
- **Infraestructura:** Vercel (monolito full-stack en un solo repositorio), GitHub Actions CI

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
| `npm run vercel-build` | Aplica migraciones pendientes (si hay URL de BD) y ejecuta `next build` |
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

## Despliegue en Vercel (frontend + backend en un solo repositorio)

La aplicación es un monolito full-stack en Next.js App Router: frontend (React 19, Tailwind CSS, shadcn/ui) y backend (Route Handlers, Server Actions, Server Components, `src/proxy.ts` y Drizzle ORM con Neon PostgreSQL) se despliegan juntos desde este mismo repositorio.

1. Subí los cambios a GitHub e importá el repositorio en [Vercel](https://vercel.com/new).
2. Vercel detecta `vercel.json` automáticamente:
   - **Framework:** `nextjs`
   - **Región:** `pdx1` (AWS `us-west-2`, misma región que Neon PostgreSQL y Neon Auth)
   - **Build Command:** `npm run vercel-build` (ejecuta `drizzle-kit migrate` de forma idempotente si `DATABASE_URL_UNPOOLED` o `DATABASE_URL` está definida y luego `next build`)
3. Configurá las variables de entorno en **Project Settings → Environment Variables** (mínimo requeridas):
   - `NEXT_PUBLIC_APP_URL` → tu dominio final en Vercel (ej. `https://tu-app.vercel.app`)
   - `DATABASE_URL` → cadena pooler de Neon PostgreSQL
   - `DATABASE_URL_UNPOOLED` → cadena directa (sin pooler) de Neon PostgreSQL para migraciones
   - `NEON_AUTH_BASE_URL` → URL de tu instancia de Neon Auth
   - `NEON_AUTH_COOKIE_SECRET` → secreto aleatorio de al menos 32 caracteres (`openssl rand -base64 32`)
4. En **Neon Auth**, agregá tu dominio de Vercel (`https://tu-app.vercel.app`) a la lista de **Trusted Origins** (y cualquier dominio personalizado si lo usás).
5. Si tenés habilitado inicio de sesión con **Google OAuth**, agregá el redirect URI de producción en Google Cloud Console (`https://<tu-instancia-neon-auth>/callback/google` o el dominio configurado en Neon Auth) y verificá que el origen de la app esté autorizado.
6. Verificá el deploy abriendo `/api/health` (debe responder `{ "status": "ok", ... }` con HTTP 200).
7. Los archivos `src/app/error.tsx` y `src/app/not-found.tsx` gestionan errores de ejecución y rutas inexistentes en producción.

## Seguridad para datos financieros

- Almacenar montos en unidad mínima entera (centavos) o `numeric(14, 2)` en PostgreSQL; nunca usar `float`.
- Usar transacciones atómicas (`getDb().transaction(...)`) para transferencias y actualizaciones de saldo.
- Verificar `requireUser()` al inicio de cada Route Handler o Server Action privada y filtrar siempre por `userId`.
- Usar claves de idempotencia (`unique`) en movimientos y webhooks.
- Verificar firma HMAC y re-consultar la API oficial de Mercado Pago antes de activar suscripciones.

## Finanzas personales

La portada utiliza datos de ejemplo de solo lectura. En `/dashboard`, cada usuario administra su propio registro manual en ARS. El saldo al cierre suma los saldos iniciales y todos los movimientos hasta el mes seleccionado. Las transferencias no cuentan como ingresos ni gastos. Los presupuestos son mensuales y las metas registran el progreso manual sin mover dinero.

Antes de abrir el panel, aplicar una vez la migración incluida con `npm run db:migrate` en la base de desarrollo correspondiente. No es necesario regenerarla. Las cuentas con movimientos asociados no se pueden eliminar.

El módulo `src/modules/finance` separa los cálculos de dominio, la validación y el contrato de persistencia, el adaptador Drizzle y la presentación. Las operaciones privadas obtienen la identidad de Neon Auth. Las claves compuestas aíslan las referencias entre cuentas y movimientos; el UUID por usuario evita insertar dos veces el mismo movimiento durante un reintento. El panel carga el historial personal completo; para historiales extensos se deberá paginar y agregar por mes en el servidor.
