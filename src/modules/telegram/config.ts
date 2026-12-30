import { getDb } from "@/db";
import { isLinked } from "./service";
import { webhookEnabled } from "./webhook";
import { personalStatus } from "./personal";

export function configuredBot() {
  const username = process.env.TELEGRAM_BOT_USERNAME;
  return username && /^[a-zA-Z][a-zA-Z0-9_]{1,28}bot$/i.test(username) &&
    webhookEnabled(process.env.TELEGRAM_WEBHOOK_SECRET) ? username : null;
}

export async function connectionStatus(userId: string): Promise<"disabled" | "linked" | "ready"> {
  if (!configuredBot()) return "disabled";
  return await isLinked(getDb(), userId) ? "linked" : "ready";
}

export async function telegramProfile(userId: string) {
  const [official, personal] = await Promise.all([connectionStatus(userId), personalStatus(getDb(), userId)]);
  return { official, personal };
}
