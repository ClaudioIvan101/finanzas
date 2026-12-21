import { expect, test } from "@playwright/test";

for (const width of [1440, 390]) {
  test(`theme cycles in one click and persists at ${width}px`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const button = page.getByRole("button", { name: /^Tema:/ });
    const root = page.locator("html");
    await expect(button).toBeEnabled({ timeout: 15000 });
    await expect(button).toHaveAccessibleName(/Automático.*Claro/);
    await expect(root).toHaveClass(/\bdark\b/);

    await button.click();
    await expect(button).toHaveAccessibleName(/Claro.*Oscuro/);
    await expect(root).toHaveClass(/\blight\b/);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(button).toBeEnabled({ timeout: 15000 });
    await expect(button).toHaveAccessibleName(/Claro.*Oscuro/);
    await expect(root).toHaveClass(/\blight\b/);

    await button.click();
    await expect(button).toHaveAccessibleName(/Oscuro.*Automático/);
    await expect(root).toHaveClass(/\bdark\b/);
    await button.press("Enter");
    await expect(button).toHaveAccessibleName(/Automático.*Claro/);
    await page.emulateMedia({ colorScheme: "light" });
    await expect(root).toHaveClass(/\blight\b/);
  });
}
