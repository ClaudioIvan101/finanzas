import { randomBytes } from "node:crypto";
import { and, eq, isNull, ne, sql } from "drizzle-orm";
import { z } from "zod";
import type { Database } from "@/db";
import { telegramLinks as links } from "@/db/schema";
import { botApi } from "./bot-api";
import { hash } from "./service";

export class SetupError extends Error {}

const owned = (userId: string) => and(eq(links.userId, userId), ne(links.botKey, "official"));
const random = () => randomBytes(32).toString("base64url");

function invitation() {
  const token = random();
  return { token, values: { tokenHash: hash(token), expiresAt: sql`now() + interval '5 minutes'` } };
}

async function inspect(token: string) {
  const url = process.env.NEXT_PUBLIC_APP_URL;
  if (!url || !URL.canParse(url) || new URL(url).protocol !== "https:") {
    throw new SetupError("El bot personal necesita una URL pública HTTPS de Finanstly.");
  }
  if (!/^\d{1,16}:[\w-]{20,100}$/.test(token)) throw new SetupError("Revisá el token de BotFather.");
  const bot = z.object({
    id: z.number().int().positive(), is_bot: z.literal(true), username: z.string().regex(/^[a-z][\w]{1,28}bot$/i),
  }).parse(await botApi(token, "getMe"));
  const botKey = String(bot.id);
  if (token.split(":")[0] !== botKey) throw new SetupError("El token no coincide con el bot.");
  if (bot.username.toLowerCase() === process.env.TELEGRAM_BOT_USERNAME?.toLowerCase()) {
    throw new SetupError("Usá el botón del bot oficial para vincular esa cuenta.");
  }
  const endpoint = new URL("/api/telegram?bot=" + botKey, new URL(url).origin).href;
  const info = z.object({ url: z.string() }).parse(await botApi(token, "getWebhookInfo"));
  if (info.url && info.url !== endpoint) {
    throw new SetupError("El bot ya tiene otro webhook. Desconectalo del otro servicio primero.");
  }
  return { botKey, username: bot.username, endpoint, registered: !!info.url };
}

export async function personalStatus(db: Database, userId: string) {
  const [link] = await db.select({ username: links.botUsername, chatId: links.chatId })
    .from(links).where(owned(userId));
  return link?.username ? { username: link.username, linked: !!link.chatId } : null;
}

export async function provision(db: Database, userId: string, token: string) {
  try {
    const { botKey, username, endpoint } = await inspect(token);
    const secret = random();
    const invite = invitation();
    // Reserve both unique keys before changing remote state. A failed call rolls back;
    // retrying the same destination also recovers a lost Telegram acknowledgement.
    return await db.transaction(async (tx) => {
      const [created] = await tx.insert(links).values({
        userId, botKey, botUsername: username, secretHash: hash(secret), ...invite.values,
      }).onConflictDoNothing().returning({ id: links.botKey });
      if (!created) throw new SetupError("El bot o la cuenta ya tiene una conexión personal.");
      const ok = await botApi(token, "setWebhook", {
        url: endpoint, secret_token: secret, allowed_updates: ["message"], max_connections: 1,
      });
      if (ok !== true) throw new Error();
      return { username, token: invite.token };
    });
  } catch (error) {
    if (error instanceof SetupError) throw error;
    throw new SetupError("No se pudo conectar con Telegram. Revisá el token e intentá de nuevo.");
  }
}

export async function renewPersonal(db: Database, userId: string) {
  const invite = invitation();
  const [link] = await db.update(links).set(invite.values)
    .where(and(owned(userId), isNull(links.chatId))).returning({ username: links.botUsername });
  return link?.username ? { username: link.username, token: invite.token } : null;
}

export async function removePersonal(db: Database, userId: string, token?: string) {
  // Always revoke financial access, even if the user lost the token or Telegram is down.
  return db.transaction(async (tx) => {
    const [link] = await tx.delete(links).where(owned(userId)).returning({ botKey: links.botKey });
    if (!link || !token) return false;
    try {
      const bot = await inspect(token);
      if (bot.botKey !== link.botKey) return false;
      return !bot.registered || await botApi(token, "deleteWebhook") === true;
    } catch { return false; }
  });
}
