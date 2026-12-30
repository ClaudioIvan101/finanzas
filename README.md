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

## Telegram (opcional)

El bot oficial y un bot personal por usuario pueden coexistir. Ambos usan datos reales y comandos en español; las vinculaciones y confirmaciones son independientes. El Inbox web sigue siendo una demostración. Antes de desplegar, aplica las migraciones hasta `0006_dual_telegram`; se conservan las conexiones oficiales anteriores.

### Bot personal

1. Configura `NEXT_PUBLIC_APP_URL` con el origen HTTPS público antes de compilar y desplegar. No requiere las variables del bot oficial.
2. En **Mi perfil → Telegram → Bot personal**, ingresa el token de un bot exclusivo de BotFather y selecciona **Conectar bot**. No uses un bot con otro servicio de sondeo activo. Se verifica la identidad y se rechaza un webhook ajeno. El registro automático usa `POST /api/telegram?bot=<id>` con un secreto aleatorio independiente. No se guarda el token: solo se conserva un resumen del secreto del webhook y del enlace temporal. No registres los cuerpos de las solicitudes ni las URL salientes de la API de Telegram en herramientas de monitoreo.
3. Abre el enlace privado, pulsa **Iniciar** y verifica la conexión desde el perfil. El enlace es personal, vence en cinco minutos y se puede regenerar. Si falló el registro, vuelve a intentarlo con el mismo bot.
4. Para desconectar, selecciona **Desvincular bot**. Puedes volver a ingresar el token para retirar también el webhook remoto. Sin token o si Telegram no responde se revoca el acceso local; el webhook anterior puede quedar registrado sin acceso a datos. Para retirarlo, vuelve a conectar el mismo bot y desvincúlalo con el token.

### Bot oficial compartido

1. Configura `TELEGRAM_BOT_USERNAME` (sin `@`) y `TELEGRAM_WEBHOOK_SECRET` tanto en el servidor como en el entorno de registro. Genera un secreto privado de 32 bytes aleatorios en Base64URL. Nunca lo publiques ni lo compartas por chat.
2. Despliega en HTTPS. El endpoint es `POST /api/telegram`. Usa un bot y un secreto distintos por entorno.
3. Solo en el entorno privado de registro, define `NEXT_PUBLIC_APP_URL` con el origen HTTPS de producción y `TELEGRAM_BOT_TOKEN` con el token de BotFather. Ejecuta `npm run telegram:webhook` para revisar el destino sin contactar a Telegram. Cuando sea correcto, `npm run telegram:webhook -- --apply` verifica la identidad del bot y **reemplaza** su webhook. Repite el registro si rotas el secreto.
4. En **Mi perfil → Telegram**, elige **Vincular Telegram**, abre el enlace personal y pulsa **Iniciar** en tu chat privado. Vuelve al perfil y verifica la conexión. El enlace vence en cinco minutos y es de un solo uso. Desvincula desde el perfil para revocar el acceso.

### Comandos de ambos bots

Prueba `/saldo`, `/gastos`, `/cuentas`, `/categorias` o `/ayuda`. Para registrar un movimiento: `/gasto 8.500,50 Comida | Efectivo | Almuerzo` o `/ingreso 50000 Sueldo | Banco`. Usa nombres de tu cuenta. Si solo tienes una cuenta puedes omitirla. Verifica el importe, la categoría y la cuenta antes de pulsar el comando de confirmación de la vista previa. También puedes usar `/cancelar`. Los registros usan la fecha de Argentina.

El bot responde mediante el [webhook de Telegram](https://core.telegram.org/bots/api#making-requests-when-getting-updates), sin token en la aplicación. Telegram no confirma la entrega de la respuesta: si se pierde una confirmación, revisa Movimientos antes de reenviar. No se guarda el historial completo del chat; una propuesta permanece pendiente hasta su reemplazo, cancelación, confirmación o desvinculación y deja de ser válida después de cinco minutos.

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
