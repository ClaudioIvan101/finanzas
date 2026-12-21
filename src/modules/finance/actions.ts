"use server";

import { revalidatePath } from "next/cache";
import { requireUser, UnauthorizedError } from "@/lib/auth";
import { change } from "./application";
import { repository } from "./repository";

export async function save(input: unknown) {
  try {
    const user = await requireUser();
    if (!(await change(repository, user.id, input)))
      return "Revisa los datos o actualiza la página para ver los cambios recientes.";
  } catch (error) {
    if (error instanceof UnauthorizedError) return "Vuelve a iniciar sesión.";
    const cause = error instanceof Error ? error.cause : null;
    if (cause && typeof cause === "object" && "code" in cause) {
      if (cause.code === "23503")
        return "La cuenta no existe o tiene movimientos asociados.";
      if (cause.code === "23505")
        return "Ya existe esa cuenta o ese presupuesto mensual.";
    }
    return "No se pudo guardar. Inténtalo nuevamente.";
  }
  revalidatePath("/dashboard");
  return null;
}
