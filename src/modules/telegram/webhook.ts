import { timingSafeEqual } from "node:crypto";
import { telegramReply, telegramUpdate, type TelegramUpdate } from "@/modules/inbox/telegram";

export function webhookEnabled(secret: string | undefined): secret is string {
  return !!secret && /^[A-Za-z0-9_-]{32,256}$/.test(secret);
}

export async function webhook(
  request: Request,
  secret: string | undefined,
  dispatch: (message: TelegramUpdate) => Promise<string | null>,
) {
  if (!webhookEnabled(secret)) return new Response(null, { status: 503 });
  const supplied = Buffer.from(request.headers.get("x-telegram-bot-api-secret-token") ?? "");
  if (supplied.length !== secret.length || !timingSafeEqual(supplied, Buffer.from(secret))) {
    return new Response(null, { status: 403 });
  }
  return respond(request, dispatch);
}

export async function respond(
  request: Request,
  dispatch: (message: TelegramUpdate) => Promise<string | null>,
) {
  const update = telegramUpdate(await request.json().catch(() => null));
  if (!update) return new Response(null, { status: 204 });
  try {
    const reply = await dispatch(update);
    if (!reply) return new Response(null, { status: 204 });
    return Response.json({
      method: "sendMessage",
      ...telegramReply(update.chatId, reply),
      link_preview_options: { is_disabled: true },
    });
  } catch {
    // Telegram retries non-2xx responses. Never log messages, link tokens or SQL parameters.
    return new Response(null, { status: 503 });
  }
}
