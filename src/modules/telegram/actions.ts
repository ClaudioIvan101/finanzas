"use server";

import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { connectionStatus, configuredBot } from "./config";
import { issueLink, unlink } from "./service";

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
