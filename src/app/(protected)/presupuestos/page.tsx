import { Suspense } from "react";
import { Spinner } from "@/components/ui/spinner";
import { FinanceScreen } from "@/modules/finance";
import { loadPrivateFinanceData } from "@/modules/finance/server";

export const metadata = { title: "Presupuestos — Finanstly" };

async function BudgetsContent() {
  const { ledger, today } = await loadPrivateFinanceData();
  return <FinanceScreen section="budgets" ledger={ledger} today={today} />;
}

export default function BudgetsPage() {
  return (
    <Suspense
      fallback={<Spinner className="mx-auto mt-20 size-6 text-primary" />}
    >
      <BudgetsContent />
    </Suspense>
  );
}
