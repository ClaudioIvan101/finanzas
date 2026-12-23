import { Suspense } from "react";
import { Spinner } from "@/components/ui/spinner";
import { FinanceScreen } from "@/modules/finance";
import { loadPrivateFinanceData } from "@/modules/finance/server";

export const metadata = { title: "Metas — Finanstly" };

async function GoalsContent() {
  const { ledger, today } = await loadPrivateFinanceData();
  return <FinanceScreen section="goals" ledger={ledger} today={today} />;
}

export default function GoalsPage() {
  return (
    <Suspense
      fallback={<Spinner className="mx-auto mt-20 size-6 text-primary" />}
    >
      <GoalsContent />
    </Suspense>
  );
}
