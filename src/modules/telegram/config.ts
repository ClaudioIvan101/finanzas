import { getDb } from "@/db";
import { isLinked } from "./service";
import { webhookEnabled } from "./webhook";

export function configuredBot() {
  const username = process.env.TELEGRAM_BOT_USERNAME;
  return username && /^[a-zA-Z][a-zA-Z0-9_]{1,28}bot$/i.test(username) &&
    webhookEnabled(process.env.TELEGRAM_WEBHOOK_SECRET) ? username : null;
}

export async function connectionStatus(userId: string): Promise<"disabled" | "linked" | "ready"> {
  if (!configuredBot()) return "disabled";
  return await isLinked(getDb(), userId) ? "linked" : "ready";
}
