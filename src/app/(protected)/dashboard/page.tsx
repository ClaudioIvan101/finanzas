import { Suspense } from "react";
import { Spinner } from "@/components/ui/spinner";
import { FinanceScreen } from "@/modules/finance";
import { loadPrivateFinanceData } from "@/modules/finance/server";

export const metadata = { title: "Mis finanzas — Finanstly" };

async function OverviewContent() {
  const { ledger, today } = await loadPrivateFinanceData();
  return <FinanceScreen section="overview" ledger={ledger} today={today} />;
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={<Spinner className="mx-auto mt-20 size-6 text-primary" />}
    >
      <OverviewContent />
    </Suspense>
  );
}
