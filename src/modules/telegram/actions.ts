"use server";

import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { connectionStatus, configuredBot } from "./config";
import { issueLink, unlink } from "./service";
import { personalStatus, provision, removePersonal, renewPersonal, SetupError } from "./personal";

export async function manageTelegram(action: "status" | "connect" | "disconnect") {
  const user = await requireUser();
  const username = configuredBot();
  if (!username) return { status: "disabled" } as const;
  const db = getDb();
  if (action === "disconnect") {
    await unlink(db, user.id);
    return { status: "ready" } as const;
  }
  if (action === "connect") {
    const token = await issueLink(db, user.id);
    if (token) return { status: "pending", url: `https://t.me/${username}?start=${token}` } as const;
  }
  return { status: await connectionStatus(user.id) } as const;
}

export async function managePersonal(action: "connect" | "renew" | "status" | "disconnect", token = "") {
  const { id } = await requireUser();
  const db = getDb();
  try {
    if (typeof token !== "string" || token.length > 128) throw new SetupError("Revisá el token.");
    if (action === "disconnect") {
      const removed = await removePersonal(db, id, token.trim());
      return { bot: null, notice: removed ? "Bot desconectado." :
        "Acceso revocado en Finanstly. El webhook puede seguir activo en Telegram sin acceso a tus datos." };
    }
    const link = action === "connect" ? await provision(db, id, token.trim())
      : action === "renew" ? await renewPersonal(db, id) : null;
    if (link) return {
      bot: { username: link.username, linked: false },
      url: `https://t.me/${link.username}?start=${link.token}`,
    };
    const bot = await personalStatus(db, id);
    return { bot, notice: bot && !bot.linked ? "Todavía falta iniciar el chat privado." : "" };
  } catch (error) {
    return { error: error instanceof SetupError ? error.message : "No se pudo actualizar el bot. Intentá de nuevo." };
  }
}
