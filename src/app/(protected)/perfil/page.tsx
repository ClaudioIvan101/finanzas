import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Spinner } from "@/components/ui/spinner";
import { requireUser, UnauthorizedError } from "@/lib/auth";
import { ProfileView } from "@/modules/auth";
import { loadPrivateFinanceData } from "@/modules/finance/server";
import { connectionStatus } from "@/modules/telegram/config";

export const metadata = {
  title: "Mi perfil — Finanstly",
  description: "Gestioná tu cuenta, preferencias y sesión en Finanstly.",
};

async function PrivateProfile() {
  await connection();
  const user = await requireUser().catch((error) => {
    if (error instanceof UnauthorizedError) redirect("/auth/sign-in");
    throw error;
  });
  const [{ ledger }, telegram] = await Promise.all([
    loadPrivateFinanceData(),
    connectionStatus(user.id),
  ]);

  return (
    <ProfileView
      telegram={telegram}
      user={{
        id: user.id,
        name: user.name ?? "",
        email: user.email,
        image: user.image ?? null,
        emailVerified: Boolean(user.emailVerified),
        createdAt: user.createdAt
          ? new Date(user.createdAt).toISOString()
          : null,
      }}
      stats={{
        accounts: ledger.accounts.length,
        entries: ledger.entries.length,
        budgets: ledger.budgets.length,
        goals: ledger.goals.length,
      }}
    />
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={<Spinner className="mx-auto mt-20 size-6 text-primary" />}
    >
      <PrivateProfile />
    </Suspense>
  );
}
