import { spawnSync } from "node:child_process";

const npxCommand = process.platform === "win32" ? "npx.cmd" : "npx";

function run(args) {
  const result = spawnSync(npxCommand, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
  });

  if (result.error) {
    console.error(`[vercel-build] Error ejecutando npx ${args.join(" ")}:`, result.error);
    process.exit(1);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

const hasDatabaseUrl = Boolean(
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL,
);

if (hasDatabaseUrl) {
  console.log("[vercel-build] Aplicando migraciones pendientes con drizzle-kit migrate...");
  run(["drizzle-kit", "migrate"]);
} else {
  console.warn(
    "[vercel-build] DATABASE_URL_UNPOOLED y DATABASE_URL no están definidas; se omiten las migraciones.",
  );
}

console.log("[vercel-build] Ejecutando build de Next.js...");
run(["next", "build"]);
