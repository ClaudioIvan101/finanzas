import { revalidateTag } from "next/cache";
import { getDb } from "@/db";
import { financeCacheTag } from "@/modules/finance/server";
import { configuredBot } from "@/modules/telegram/config";
import { handleUpdate } from "@/modules/telegram/service";
import { webhook } from "@/modules/telegram/webhook";

export function POST(request: Request) {
  if (!configuredBot()) return new Response(null, { status: 503 });
  return webhook(request, process.env.TELEGRAM_WEBHOOK_SECRET, (update) =>
    handleUpdate(getDb(), update, (userId) => {
      revalidateTag(financeCacheTag(userId), { expire: 0 });
    }),
  );
}
