import { cacheLife, cacheTag } from "next/cache";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { requireUser, UnauthorizedError } from "@/lib/auth";
import { repository } from "./repository";

export function financeCacheTag(userId: string) {
  return `finance:${userId}`;
}

async function getCachedLedger(userId: string) {
  "use cache";
  cacheTag(financeCacheTag(userId));
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });
  return repository.load(userId);
}

export async function loadPrivateFinanceData() {
  await connection();
  const user = await requireUser().catch((error) => {
    if (error instanceof UnauthorizedError) redirect("/auth/sign-in");
    throw error;
  });
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date());
  const ledger = await getCachedLedger(user.id);
  return { ledger, today };
}
