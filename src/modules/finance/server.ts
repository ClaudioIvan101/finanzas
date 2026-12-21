import { redirect } from "next/navigation";
import { connection } from "next/server";
import { requireUser, UnauthorizedError } from "@/lib/auth";
import { repository } from "./repository";

export async function loadPrivateFinanceData() {
  await connection();
  const user = await requireUser().catch((error) => {
    if (error instanceof UnauthorizedError) redirect("/auth/sign-in");
    throw error;
  });
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date());
  const ledger = await repository.load(user.id);
  return { ledger, today };
}
