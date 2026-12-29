"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireUser, UnauthorizedError } from "@/lib/auth";
import { change } from "./application";
import { sectionRoutes } from "./format";
import { repository } from "./repository";
import { financeCacheTag } from "./server";

export async function save(input: unknown) {
  let userId: string;
  try {
    const user = await requireUser();
    userId = user.id;
    if (!(await change(repository, user.id, input)))
      return "Revisa los datos o actualiza la página para ver los cambios recientes.";
  } catch (error) {
    if (error instanceof UnauthorizedError) return "Vuelve a iniciar sesión.";
    const cause = error instanceof Error ? error.cause : null;
    if (cause && typeof cause === "object" && "code" in cause) {
      if (cause.code === "BUDGET_CATEGORY")
        return "Los presupuestos requieren una categoría de gasto o de ambos tipos.";
      if (cause.code === "CATEGORY_IN_USE")
        return "No se puede eliminar una categoría con movimientos o presupuestos asociados.";
      if (cause.code === "CATEGORY_LAST")
        return "Necesitás mantener al menos una categoría.";
      if (cause.code === "23503")
        return "La cuenta no existe o tiene movimientos asociados.";
      if (cause.code === "23505")
        return "Ya existe una cuenta, categoría o presupuesto con ese nombre.";
    }
    return "No se pudo guardar. Inténtalo nuevamente.";
  }
  updateTag(financeCacheTag(userId));
  for (const route of Object.values(sectionRoutes)) {
    revalidatePath(route);
  }
  return null;
}
