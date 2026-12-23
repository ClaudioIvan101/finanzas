import { expect, test } from "@playwright/test";

test("health endpoint returns ok without caching", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBe(true);
  expect(response.headers()["cache-control"]).toBe("no-store");
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
  expect(response.headers()["x-frame-options"]).toBe("DENY");

  const body = (await response.json()) as { status: string; timestamp: string };
  expect(body.status).toBe("ok");
  expect(body.timestamp).toBeTruthy();
});

test("home page loads with Spanish lang attribute", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page).toHaveTitle(/Finanstly/i);
});
