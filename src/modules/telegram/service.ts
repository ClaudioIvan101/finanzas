import { createHash, randomBytes, randomUUID } from "node:crypto";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import type { Database } from "@/db";
import { accounts, categories, telegramLinks as links, telegramUpdates } from "@/db/schema";
import { change } from "@/modules/finance/application";
import { summarize } from "@/modules/finance/domain";
import { money } from "@/modules/finance/format";
import { financeRepository } from "@/modules/finance/repository";
import type { TelegramUpdate } from "@/modules/inbox/telegram";
import { help, names, normalize, parseEntry, resolveEntry } from "./commands";

export const hash = (token: string) => createHash("sha256").update(token).digest("hex");
const argentina = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Argentina/Buenos_Aires" });

export async function issueLink(db: Database, userId: string) {
  const token = randomBytes(32).toString("base64url");
  const values = { tokenHash: hash(token), expiresAt: sql`now() + interval '5 minutes'` };
  const [created] = await db.insert(links).values({ userId, ...values })
    .onConflictDoUpdate({ target: [links.userId, links.botKey], set: values, setWhere: isNull(links.chatId) })
    .returning({ userId: links.userId });
  return created ? token : null;
}

export async function isLinked(db: Database, userId: string) {
  const [link] = await db.select({ chat: links.chatId }).from(links)
    .where(and(eq(links.userId, userId), eq(links.botKey, "official")));
  return !!link?.chat;
}

export async function unlink(db: Database, userId: string) {
  await db.delete(links).where(and(eq(links.userId, userId), eq(links.botKey, "official")));
}

export async function handleUpdate(
  db: Database,
  { updateId, chatId, text, messageId }: TelegramUpdate,
  invalidate?: (userId: string) => void,
  personal?: { botKey: string; secretHash: string },
) {
  const botKey = personal?.botKey ?? "official";
  const scope = eq(links.botKey, botKey);
  let changed: string | undefined;
  const result = await db.transaction(async (tx) => {
    // Serialize revocation and re-registration with in-flight personal deliveries.
    if (personal) {
      const [active] = await tx.select({ user: links.userId }).from(links)
        .where(and(scope, eq(links.secretHash, personal.secretHash))).for("update");
      if (!active) return null;
    }
    const [receipt] = await tx.insert(telegramUpdates).values({ botKey, updateId })
      .onConflictDoNothing().returning({ id: telegramUpdates.updateId });
    if (!receipt) return null;

    const [link] = await tx.select().from(links).where(and(scope, eq(links.chatId, chatId))).for("update");
    const start = /^\/start ([A-Za-z0-9_-]{43})$/.exec(text);
    if (start?.[1]) {
      if (link) return "Este chat ya está vinculado. Para cambiar de cuenta, desvinculalo desde Mi perfil.";
      const [linked] = await tx.update(links).set({
        chatId, lastMessageId: messageId, tokenHash: null, expiresAt: null,
      }).where(and(
        scope, eq(links.tokenHash, hash(start[1])), isNull(links.chatId), gt(links.expiresAt, sql`now()`),
      )).returning({ id: links.userId });
      return linked ? "Telegram vinculado a Finanstly.\n\n" + help
        : "Enlace inválido o vencido. Generá otro desde Mi perfil.";
    }
    if (!link) return "Para vincular este chat, abrí Mi perfil → Telegram en Finanstly.";
    if (messageId <= link.lastMessageId) return null;

    const { userId, pending } = link;
    const owned = and(scope, eq(links.userId, userId), eq(links.chatId, chatId));
    const command = normalize(text).replace(/^[¿/]/, "").replace(/\?$/, "");
    await tx.update(links).set({ lastMessageId: messageId }).where(owned);
    if (command === "cancelar") {
      await tx.update(links).set({ pending: null }).where(owned);
      return "Vista previa descartada.";
    }
    const repo = financeRepository(() => tx);
    const today = argentina.format(new Date());
    if (command.startsWith("confirmar")) {
      if (!pending || command !== "confirmar_" + pending.code ||
          pending.expires <= Date.now() || pending.date !== today) {
        return "Confirmación inválida o vencida. Enviá el movimiento otra vez.";
      }
      await tx.update(links).set({ pending: null }).where(owned);
      const [category] = await tx.select().from(categories).where(and(
        eq(categories.userId, userId), eq(categories.id, pending.categoryId),
        eq(categories.name, pending.category),
      )).for("share");
      const [account] = await tx.select().from(accounts).where(and(
        eq(accounts.userId, userId), eq(accounts.id, pending.accountId),
        eq(accounts.name, pending.account),
      )).for("share");
      if (!account || !category || (category.kind !== "both" && category.kind !== pending.kind)) {
        return "La cuenta o categoría cambió. Revisá los datos y volvé a intentar.";
      }
      const saved = await change(repo, userId, {
        resource: "entries", action: "create", id: randomUUID(), date: pending.date,
        name: pending.name, kind: pending.kind, amount: pending.amount,
        account: account.id, category: category.name, destination: null,
      });
      if (!saved) return "No se pudo guardar el movimiento. Revisá los datos.";
      changed = userId;
      return `Movimiento registrado: ${pending.name} · $ ${pending.amount} · ${pending.account}.`;
    }

    const balance = /^(saldo|mi saldo|cuanto tengo|cual es mi saldo)( disponible)?$/.test(command);
    const spending = /^(gastos|mis gastos|cuanto gaste|resumen)( del mes| este mes)?$/.test(command);
    const entry = parseEntry(text);
    if (!balance && !spending && !entry && command !== "cuentas" && command !== "categorias") return help;
    const ledger = await repo.load(userId);
    if (balance || spending) {
      const report = summarize(ledger, today.slice(0, 7), today);
      return balance ? "Saldo disponible: " + money(report.total)
        : "Gastos de este mes hasta hoy: " + money(report.expense);
    }
    if (!entry) return command === "cuentas" ? "Cuentas: " + names(ledger.accounts)
      : "Categorías: " + names(ledger.categories);

    const resolved = resolveEntry(entry, ledger);
    if (typeof resolved === "string") return resolved;
    const code = randomBytes(6).toString("hex");
    await tx.update(links).set({
      pending: { ...resolved, code, date: today, expires: Date.now() + 300_000 },
    }).where(owned);
    return [
      `${entry.kind === "income" ? "Ingreso" : "Gasto"} · $ ${entry.amount} · ${today}`,
      `Cuenta: ${resolved.account}`, `Categoría: ${resolved.category}`, `Detalle: ${resolved.name}`,
      "Para guardar en los próximos 5 minutos, tocá:", `/confirmar_${code}`, "O /cancelar",
    ].join("\n");
  });
  if (changed) invalidate?.(changed);
  return result;
}
