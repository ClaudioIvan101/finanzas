import { expect, it } from "vitest";
import { simulate } from "@/modules/inbox/bot";
import { telegramMessage, telegramReply } from "@/modules/inbox/telegram";

it("previews an ARS expense without claiming it was saved", () => {
  const reply = simulate("Gasté $ 12.345,67 en comida");
  expect(reply).toContain("12.345,67");
  expect(reply).toContain("No se guardó");
  expect(simulate("Registrar un gasto")).toContain("importe");
  expect(simulate("¿Cuánto gasté este mes?")).toContain("ejemplo");
});

it("maps only private text updates, preserving the reply's recipient", () => {
  const chat = { id: 123, type: "private" };
  const message = { chat, text: " Saldo " };
  expect(telegramMessage({ message })).toEqual({ chatId: 123, text: "Saldo" });
  expect(telegramReply(123, "Saldo de ejemplo")).toEqual({
    chat_id: 123, text: "Saldo de ejemplo",
  });
  expect(telegramMessage({ message: { chat } })).toBeNull();
  expect(telegramMessage({ message: { ...message, chat: { ...chat, type: "group" } } })).toBeNull();
  expect(telegramMessage({ message: { chat, text: " " } })).toBeNull();
});
