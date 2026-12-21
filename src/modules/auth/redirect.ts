import { getSafeRedirectTo } from "@better-auth-ui/core";

/**
 * Valida un destino de redirección para evitar redirecciones abiertas (open redirects).
 * Reutiliza `getSafeRedirectTo` de Better Auth UI y bloquea además rutas protocol-relative ("//")
 * según la guía oficial de @neon/auth.
 */
export function getSafeRedirectPath(
  raw: string | null | undefined,
  origin: string,
  fallback = "/dashboard"
): string {
  if (!raw || raw.startsWith("//") || raw.includes("\\")) return fallback;
  const path = getSafeRedirectTo(raw, origin);
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
    return fallback;
  }
  return path;
}
