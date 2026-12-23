import { Suspense } from "react";
import { Spinner } from "@/components/ui/spinner";
import { FinanceScreen } from "@/modules/finance";
import { loadPrivateFinanceData } from "@/modules/finance/server";

export const metadata = { title: "Categorías — Finanstly" };

async function CategoriesContent() {
  const { ledger, today } = await loadPrivateFinanceData();
  return <FinanceScreen section="categories" ledger={ledger} today={today} />;
}

export default function CategoriesPage() {
  return (
    <Suspense
      fallback={<Spinner className="mx-auto mt-20 size-6 text-primary" />}
    >
      <CategoriesContent />
    </Suspense>
  );
}
