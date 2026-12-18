import { createNeonAuth, type NeonAuth } from "@neon/auth/next/server";
import { getAuthEnv } from "@/lib/env";

const globalForAuth = globalThis as unknown as {
  __misaasAuth?: NeonAuth;
};

/**
 * Inicialización perezosa de Neon Auth para evitar fallos en tiempo de build
 * cuando las variables de entorno aún no están definidas.
 */
export function getAuth(): NeonAuth {
  if (!globalForAuth.__misaasAuth) {
    const { NEON_AUTH_BASE_URL, NEON_AUTH_COOKIE_SECRET } = getAuthEnv();
    globalForAuth.__misaasAuth = createNeonAuth({
      baseUrl: NEON_AUTH_BASE_URL,
      cookies: {
        secret: NEON_AUTH_COOKIE_SECRET,
        sessionDataTtl: 300,
      },
    });
  }
  return globalForAuth.__misaasAuth;
}

export class UnauthorizedError extends Error {
  constructor(message = "Autenticación requerida") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

/**
 * Usar en cada Route Handler o Server Action privada para garantizar
 * autenticación y obtener el usuario actual antes de consultar la BD.
 */
export async function requireUser() {
  const { data: session } = await getAuth().getSession();
  if (!session?.user?.id) {
    throw new UnauthorizedError();
  }
  return session.user;
}
