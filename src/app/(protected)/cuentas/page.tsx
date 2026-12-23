import { Suspense } from "react";
import { Spinner } from "@/components/ui/spinner";
import { FinanceScreen } from "@/modules/finance";
import { loadPrivateFinanceData } from "@/modules/finance/server";

export const metadata = { title: "Cuentas — Finanstly" };

async function AccountsContent() {
  const { ledger, today } = await loadPrivateFinanceData();
  return <FinanceScreen section="accounts" ledger={ledger} today={today} />;
}

export default function AccountsPage() {
  return (
    <Suspense
      fallback={<Spinner className="mx-auto mt-20 size-6 text-primary" />}
    >
      <AccountsContent />
    </Suspense>
  );
}
