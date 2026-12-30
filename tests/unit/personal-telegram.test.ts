import { readFileSync } from "node:fs";
import { botApi } from "@/modules/telegram/bot-api";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { expect, it, vi } from "vitest";
import * as schema from "@/db/schema";
import { issueLink, handleUpdate, unlink } from "@/modules/telegram/service";
import { provision, removePersonal, personalStatus, renewPersonal } from "@/modules/telegram/personal";
import { receivePersonal } from "@/modules/telegram/receive-personal";

vi.mock("@/modules/telegram/bot-api", () => ({ botApi: vi.fn() }));

it("keeps the old bot and each private bot independent through migration, confirmation and revocation", async () => {
  const client = new PGlite();
  const db = drizzle(client, { schema });
  let id = "123456789";
  const token = id + ":" + "X".repeat(35);
  let currentUrl = "https://other.example/webhook";
  let username = "OfficialBot";
  let fail = false;
  let key = "";
  vi.mocked(botApi).mockImplementation(async (_, method, args) => {
    const body = args as { secret_token: string; url: string };
    if (method === "getMe") return { id: Number(id), username, is_bot: true };
    if (method === "getWebhookInfo") return { url: currentUrl };
    if (fail) throw new Error(token);
    if (method === "setWebhook") {
      key = body.secret_token;
      currentUrl = body.url;
    } else if (method === "deleteWebhook") currentUrl = "";
    else throw new Error("Unexpected Telegram method");
    return true;
  });

  vi.stubEnv("TELEGRAM_BOT_USERNAME", username);
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://example.com");
  try {
    const journal = JSON.parse(readFileSync("drizzle/meta/_journal.json", "utf8"));
    for (const { tag } of journal.entries) {
      if (tag.startsWith("0006_")) {
        await client.exec("insert into telegram_links(user_id,chat_id) values ('A',801); insert into telegram_updates(update_id) values (1)");
      }
      await client.exec(readFileSync(`drizzle/${tag}.sql`, "utf8"));
    }
    await db.insert(schema.accounts).values([
      { userId: "A", id: crypto.randomUUID(), name: "Banco", amount: 250000 },
      { userId: "B", id: crypto.randomUUID(), name: "Otra", amount: 50000 },
    ]);
    await expect(provision(db, "A", token)).rejects.toThrow(/oficial/);
    username = "AhorroBot";
    await expect(provision(db, "A", token)).rejects.toThrow(/webhook/);
    vi.stubEnv("TELEGRAM_BOT_USERNAME", "");
    currentUrl = "";
    fail = true;
    await expect(provision(db, "A", token)).rejects.toThrow(/Telegram/);
    expect(await personalStatus(db, "A")).toBeNull();
    fail = false;
    const link = await provision(db, "A", token);
    expect(link.username).toBe(username);
    expect(key).toMatch(/^[\w-]{43}$/);
    const snapshot = JSON.stringify(await db.select().from(schema.telegramLinks));
    for (const value of [token, key, link.token]) expect(snapshot).not.toContain(value);
    const savedKey = key;
    await expect(provision(db, "B", token)).rejects.toThrow();
    expect(key).toBe(savedKey);
    expect(await personalStatus(db, "B")).toBeNull();
    const send = async (text: string, n: number, secret = key, chatId = 801) => {
      const req = new Request(currentUrl, { method: "POST",
        headers: { "X-Telegram-Bot-Api-Secret-Token": secret },
        body: JSON.stringify({ update_id: n, message: { text, message_id: n,
          chat: { type: "private", id: chatId }, from: { id: chatId, is_bot: false } } }),
      });
      const response = await receivePersonal(db, req, id);
      return response.status === 200 ? (await response.json()).text as string : String(response.status);
    };
    const official = (text: string, n: number, chatId = 801) =>
      handleUpdate(db, { text, updateId: n, messageId: n, chatId });
    expect(await official("/saldo", 1)).toBeNull();
    expect(await send("/saldo", 1, "z".repeat(43))).toBe("403");
    expect(await send("/start " + await issueLink(db, "B"), 1)).toContain("inválido");
    expect(await official("/start " + link.token, 2, 802)).toContain("inválido");
    const fresh = await renewPersonal(db, "A");
    expect(await send("/start " + link.token, 10)).toContain("inválido");
    expect(await send("/start " + fresh!.token, 2)).toContain("vinculado");
    expect(await renewPersonal(db, "A")).toBeNull();
    expect(await send("/saldo", 3, key, 802)).not.toContain("2.500");
    expect(await send("/saldo", 4)).toContain("2.500");
    expect(await official("/saldo", 4)).toContain("2.500");
    const confirm = (await send("/gasto 20 Comida | Banco", 5)).match(/\/confirmar_\w+/)![0];
    const firstBot = { id, username, currentUrl, key };
    id = "987654321";
    username = "AhorroDosBot";
    currentUrl = "";
    const secondToken = id + ":" + "Y".repeat(35);
    await expect(provision(db, "A", secondToken)).rejects.toThrow();
    const second = await provision(db, "B", secondToken);
    expect(await send("/saldo", 1, savedKey)).toBe("403");
    expect(await send("/start " + second.token, 2)).toContain("vinculado");
    expect(await send("/saldo", 4)).toContain("500,00");
    expect(await send(confirm, 6)).not.toContain("registrado");
    expect(await removePersonal(db, "B", secondToken)).toBe(true);
    ({ id, username, currentUrl, key } = firstBot);
    expect(await official(confirm, 6)).not.toContain("registrado");
    expect(await send(confirm, 6)).toContain("registrado");
    expect(await send(confirm, 6)).toBe("204");
    await unlink(db, "A");
    expect(await send("/saldo", 7)).toContain("2.480");
    expect(await removePersonal(db, "A")).toBe(false);
    expect(await send("/saldo", 8)).toBe("403");
    await provision(db, "A", token);
    expect(await send("/saldo", 9, savedKey)).toBe("403");
    expect(await removePersonal(db, "A", token)).toBe(true);
    expect(currentUrl).toBe("");
  } finally {
    vi.resetAllMocks();
    vi.unstubAllEnvs();
    await client.close();
  }
}, 60000);
