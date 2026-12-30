import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { TelegramSettings } from "@/modules/telegram/settings";
import * as schema from "@/db/schema";
import { parseEntry } from "@/modules/telegram/commands";
import { webhook } from "@/modules/telegram/webhook";
import { handleUpdate, issueLink, unlink } from "@/modules/telegram/service";

const secret = "a".repeat(40);
vi.mock("@/modules/telegram/actions", () => ({ manageTelegram: vi.fn() }));

it("exposes linking and revocation only when available", () => {
  const render = (initial: "ready" | "linked" | "disabled") =>
    renderToStaticMarkup(createElement(TelegramSettings, { initial }));
  expect(render("ready")).toContain("Vincular Telegram");
  expect(render("linked")).toContain("Desvincular");
  expect(render("disabled")).not.toContain("Vincular Telegram");
  expect(render("disabled")).toContain("Token de BotFather");
  expect(render("disabled")).toContain('type="password"');
});
const chat = { id: 801, type: "private" };
const sender = { id: chat.id, is_bot: false };
const message = { chat, from: sender, message_id: 2, text: "/saldo" };
const request = (body: unknown, key = secret) => new Request("https://example.com/api/telegram", {
  method: "POST",
  headers: { "X-Telegram-Bot-Api-Secret-Token": key },
  body: JSON.stringify(body),
});

it("fails closed and ignores non-private, forwarded and mismatched senders", async () => {
  const unexpected = async (): Promise<never> => { throw new Error("Unauthorized dispatch"); };
  expect((await webhook(request({}), undefined, unexpected)).status).toBe(503);
  expect((await webhook(request({}, "wrong"), secret, unexpected)).status).toBe(403);
  for (const patch of [
    { chat: { ...chat, type: "group" } }, { from: { ...sender, id: 804 } },
    { from: { ...sender, is_bot: true } }, { forward_origin: {} }, { text: " " },
  ]) {
    const response = await webhook(request({ update_id: 1, message: { ...message, ...patch } }), secret, unexpected);
    expect(response.status).toBe(204);
  }
});

it("parses only unambiguous ARS amounts and preserves centavos", () => {
  expect(parseEntry("Gasté $ 12.345,67 en Comida con Efectivo")).toEqual({
    kind: "expense", amount: "12345,67", category: "Comida", account: "Efectivo",
  });
  expect(parseEntry("/ingreso 0,01 Sueldo | Banco | Pago mensual")).toMatchObject({
    kind: "income", amount: "0,01", name: "Pago mensual",
  });
  for (const amount of ["0", "-100", "1e2", "1,234", "12.34", "1.00.000", "123456789012"]) {
    expect(parseEntry(`/gasto ${amount} Comida`)).toBeNull();
  }
});

it("links, previews, commits once and revokes access in isolated PostgreSQL", async () => {
  const client = new PGlite();
  const db = drizzle(client, { schema });
  try {
    const journal = JSON.parse(readFileSync("drizzle/meta/_journal.json", "utf8"));
    for (const { tag } of journal.entries) {
      await client.exec(readFileSync(`drizzle/${tag}.sql`, "utf8"));
    }
    await db.insert(schema.accounts).values([
      { userId: "A", id: crypto.randomUUID(), name: "Banco", amount: 250000 },
      { userId: "A", id: crypto.randomUUID(), name: "Efectivo", amount: 50000 },
      { userId: "B", id: crypto.randomUUID(), name: "Privada", amount: 888800 },
    ]);
    let id = 0;
    async function send(text: string, chatId = 801, updateId = ++id) {
      const body = {
        update_id: updateId,
        message: {
          chat: { id: chatId, type: "private" }, from: { id: chatId, is_bot: false },
          message_id: updateId, text,
        },
      };
      const res = await webhook(request(body), secret, (update) => handleUpdate(db, update));
      if (res.status === 204) return "";
      expect(res.status).toBe(200);
      const reply = await res.json();
      expect(reply).toMatchObject({ method: "sendMessage", chat_id: chatId });
      return reply.text as string;
    }
    expect(await send("/saldo")).toContain("vincul");
    const stale = await issueLink(db, "A");
    const token = await issueLink(db, "A");
    expect(token).toMatch(/^[\w-]{43}$/);
    expect(JSON.stringify(await db.select().from(schema.telegramLinks))).not.toContain(token);
    expect(await send("/start " + stale)).toContain("inválido");
    expect(await send("/start " + token)).toContain("vinculad");
    expect(await issueLink(db, "A")).toBeNull();
    expect(await send("/start " + token, 802)).toContain("inválido");
    expect(await send("/saldo", 802)).toContain("vincul");
    expect(await send("/saldo")).toContain("3.000,00");
    expect(await send("/cuentas")).not.toContain("Privada");
    expect(await send("/gasto 100 Comida")).toContain("Efectivo");
    expect(await send("/gasto 100 Comida | Privada")).not.toContain("/confirmar_");
    expect(await send("/gasto 100 Sueldo | Banco")).not.toContain("/confirmar_");
    const preview = await send("Gasté $ 1.234,56 en Comida con Banco");
    const confirm = preview.match(/\/confirmar_\w+/)?.[0];
    expect(confirm).toBeTruthy();
    expect(await db.select().from(schema.entries)).toHaveLength(0);
    expect(await send(confirm!, 802)).toContain("vincul");
    expect(await send(confirm!)).toContain("registrado");
    expect(await send(confirm!, 801, id)).toBe("");
    expect(await send(confirm!)).not.toContain("registrado");
    expect(await db.select().from(schema.entries)).toMatchObject([
      { userId: "A", amount: 123456, category: "Comida" },
    ]);
    expect(await send("¿Cuánto gasté este mes?")).toContain("1.234,56");
    expect(await send("/saldo")).toContain("1.765,44");
    const pending = await send("/ingreso 20 Sueldo | Banco");
    await send("/cancelar");
    expect(await send(pending.match(/\/confirmar_\w+/)![0])).not.toContain("registrado");
    const draft = await send("/ingreso 0,01 Sueldo | Banco");
    const confirmation = draft.match(/\/confirmar_\w+/)![0];
    await client.exec("ALTER TABLE entries ADD CONSTRAINT fail_test CHECK (kind <> 'income')");
    const retryId = ++id;
    const retry = { updateId: retryId, messageId: retryId, text: confirmation, chatId: 801 };
    await expect(handleUpdate(db, retry)).rejects.toThrow();
    await client.exec("ALTER TABLE entries DROP CONSTRAINT fail_test");
    expect(await handleUpdate(db, retry)).toContain("registrado");
    expect(await handleUpdate(db, retry)).toBeNull();
    expect(await send("/saldo")).toContain("1.765,45");
    const staleDraft = await send("/gasto 5 Comida | Banco");
    await client.exec("UPDATE accounts SET name = 'Banco nuevo' WHERE name = 'Banco'");
    expect(await send(staleDraft.match(/\/confirmar_\w+/)![0])).toContain("cambió");
    await unlink(db, "A");
    expect(await send("/saldo")).toContain("vincul");
    const expired = await issueLink(db, "A");
    await client.exec("UPDATE telegram_links SET expires_at = now() - interval '1 minute'");
    expect(await send("/start " + expired)).toContain("inválido");
  } finally {
    await client.close();
  }
}, 60000);
