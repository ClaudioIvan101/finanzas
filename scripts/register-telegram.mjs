import { config } from "dotenv";

config({ path: [".env.local", ".env"], quiet: true });
const {
  TELEGRAM_BOT_TOKEN: token,
  TELEGRAM_BOT_USERNAME: username,
  TELEGRAM_WEBHOOK_SECRET: secret,
  NEXT_PUBLIC_APP_URL: origin,
} = process.env;

async function call(method, body = {}) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
    redirect: "error",
  });
  const result = await response.json();
  if (!response.ok || !result.ok) throw new Error();
  return result.result;
}

async function register() {
  const url = origin && URL.canParse(origin) ? new URL(origin) : null;
  if (url?.protocol !== "https:" || url.username || url.password ||
      !/^[a-zA-Z][a-zA-Z0-9_]{1,28}bot$/i.test(username ?? "") ||
      !/^[A-Za-z0-9_-]{32,256}$/.test(secret ?? "") ||
      !/^\d+:[\w-]+$/.test(token ?? "")) {
    console.error("Check NEXT_PUBLIC_APP_URL and Telegram settings. No changes made.");
    process.exitCode = 1;
    return;
  }
  const endpoint = new URL("/api/telegram", url).href;
  console.log(`@${username} → ${endpoint}`);
  if (process.argv[2] !== "--apply") {
    console.log("Dry run only. Add --apply to replace this bot's webhook.");
    return;
  }
  const bot = await call("getMe");
  if (bot.username.toLowerCase() !== username.toLowerCase()) {
    console.error("Bot username mismatch. No changes made.");
    process.exitCode = 1;
    return;
  }
  await call("setWebhook", {
    url: endpoint, secret_token: secret, allowed_updates: ["message"], max_connections: 1,
  });
  console.log("Webhook registered.");
}

register().catch(() => {
  // Do not print fetch errors: the Telegram URL contains the bot token.
  console.error("Registration could not be confirmed. Check credentials and webhook status.");
  process.exitCode = 1;
});
