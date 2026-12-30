import { and, eq } from "drizzle-orm";
import type { Database } from "@/db";
import { telegramLinks as links } from "@/db/schema";
import { handleUpdate, hash } from "./service";
import { respond, webhookEnabled } from "./webhook";

export async function receivePersonal(
  db: Database, request: Request, botKey: string, invalidate?: (userId: string) => void,
) {
  const secret = request.headers.get("x-telegram-bot-api-secret-token") ?? undefined;
  if (!/^\d{1,16}$/.test(botKey) || !webhookEnabled(secret)) return new Response(null, { status: 403 });
  const secretHash = hash(secret);
  try {
    const [link] = await db.select({ bot: links.botKey }).from(links)
      .where(and(eq(links.botKey, botKey), eq(links.secretHash, secretHash)));
    if (!link) return new Response(null, { status: 403 });
    return respond(request, (update) => handleUpdate(db, update, invalidate, { botKey, secretHash }));
  } catch {
    return new Response(null, { status: 503 });
  }
}
