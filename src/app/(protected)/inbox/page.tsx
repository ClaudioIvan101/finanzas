import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Spinner } from "@/components/ui/spinner";
import { requireUser, UnauthorizedError } from "@/lib/auth";
import { Inbox } from "@/modules/inbox/inbox";

export const metadata = { title: "Inbox — Finanstly" };

async function PrivateInbox() {
  await connection();
  await requireUser().catch((error) => {
    if (error instanceof UnauthorizedError) redirect("/auth/sign-in");
    throw error;
  });
  return <Inbox />;
}

export default function InboxPage() {
  return (
    <Suspense fallback={<Spinner className="mx-auto mt-20 size-6 text-primary" />}>
      <PrivateInbox />
    </Suspense>
  );
}
