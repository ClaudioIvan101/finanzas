import { z } from "zod";

const privateUpdate = z.object({
  message: z.object({
    chat: z.object({ type: z.literal("private"), id: z.number().int().positive() }),
    text: z.string().trim().min(1).max(4096),
  }),
});

export function telegramMessage(update: unknown) {
  const result = privateUpdate.safeParse(update);
  if (!result.success) return null;
  const { chat, text } = result.data.message;
  return { chatId: chat.id, text };
}

const envelope = z.object({
  update_id: z.number().int().nonnegative(),
  message: z.object({
    message_id: z.number().int().positive(),
    from: z.object({ id: z.number().int().positive(), is_bot: z.literal(false) }),
    forward_origin: z.never().optional(),
    via_bot: z.never().optional(),
    business_connection_id: z.never().optional(),
  }),
});

export function telegramUpdate(body: unknown) {
  const parsed = envelope.safeParse(body);
  const message = telegramMessage(body);
  if (!parsed.success || !message || parsed.data.message.from.id !== message.chatId) return null;
  return { ...message, updateId: parsed.data.update_id, messageId: parsed.data.message.message_id };
}

export type TelegramUpdate = NonNullable<ReturnType<typeof telegramUpdate>>;

export function telegramReply(chatId: number, text: string) {
  return { chat_id: chatId, text };
}
