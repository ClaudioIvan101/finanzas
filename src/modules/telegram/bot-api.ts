import { request } from "node:https";

// Avoid framework fetch caching, redirects and URL logging: the API path contains the token.
export function botApi(token: string, method: "getMe" | "getWebhookInfo" | "setWebhook" | "deleteWebhook", body = {}) {
  return new Promise<unknown>((resolve, reject) => {
    const fail = () => reject(new Error("Telegram API unavailable"));
    const req = request({
      hostname: "api.telegram.org", path: `/bot${token}/${method}`, method: "POST",
      signal: AbortSignal.timeout(6000), headers: { "Content-Type": "application/json" },
    }, (response) => {
      let data = "";
      response.setEncoding("utf8");
      response.on("data", (chunk) => { data += chunk; });
      response.on("error", fail);
      response.on("end", () => {
        try {
          const value = JSON.parse(data);
          if (response.statusCode === 200 && value?.ok === true) resolve(value.result);
          else fail();
        } catch { fail(); }
      });
    });
    req.on("error", fail);
    req.end(JSON.stringify(body));
  });
}
