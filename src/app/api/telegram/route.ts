import { revalidateTag } from "next/cache";
import { getDb } from "@/db";
import { financeCacheTag } from "@/modules/finance/server";
import { configuredBot } from "@/modules/telegram/config";
import { handleUpdate } from "@/modules/telegram/service";
import { webhook } from "@/modules/telegram/webhook";
import { receivePersonal } from "@/modules/telegram/receive-personal";

function invalidate(userId: string) {
  revalidateTag(financeCacheTag(userId), { expire: 0 });
}

export function POST(request: Request) {
  const botKey = new URL(request.url).searchParams.get("bot");
  if (botKey !== null) return receivePersonal(getDb(), request, botKey, invalidate);
  if (!configuredBot()) return new Response(null, { status: 503 });
  return webhook(request, process.env.TELEGRAM_WEBHOOK_SECRET, (update) =>
    handleUpdate(getDb(), update, invalidate),
  );
}
