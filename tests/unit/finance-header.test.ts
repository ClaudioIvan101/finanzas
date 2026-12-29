import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { FinanceHeader } from "@/modules/finance/components/finance-header";
import { sections } from "@/modules/finance/format";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));
vi.mock("@/components/auth/user/user-button", () => ({ UserButton: () => null }));
vi.mock("@/components/theme-picker", () => ({ ThemePicker: () => null }));

it("offers an expanded desktop sidebar independent of the closed mobile menu", () => {
  const html = renderToStaticMarkup(createElement(FinanceHeader, {}));
  expect(html).toMatch(/<button[^>]*aria-expanded="true"[^>]*aria-label="Contraer barra lateral"/);
  expect(html).toMatch(/<button[^>]*aria-expanded="false"[^>]*aria-label="Abrir menú"/);
});

it("connects the collapsed menu to the finance navigation and marks the current page", () => {
  const html = renderToStaticMarkup(createElement(FinanceHeader, {}));
  expect(html).toMatch(/<button[^>]*aria-expanded="false"/);
  expect(html).toContain('aria-controls="finance-menu"');
  expect(html).toMatch(/<div id="finance-menu"[^>]*><nav aria-label="Finanzas"/);
  expect(html.match(/aria-current="page"/g)).toHaveLength(1);
  expect(html).toMatch(/<a[^>]*aria-current="page"[^>]*href="\/dashboard"/);
});

it.each([true, false])("keeps a labeled, decorative icon per tab (preview: %s)", (preview) => {
  const html = renderToStaticMarkup(createElement(FinanceHeader, { preview }));
  const nav = html.split("<nav")[1].split("</nav>")[0];
  const tabs = nav.match(/<(?:button|a)\b.*?<\/(?:button|a)>/g) ?? [];
  const labels = preview ? Object.values(sections) : [
    "Resumen", "Movimientos", "Cuentas", "Inbox", "Presupuestos", "Categorías", "Metas",
  ];
  expect(tabs).toHaveLength(labels.length);
  if (preview) expect(nav).not.toContain("/inbox");
  else expect(tabs[3]).toContain('href="/inbox"');
  tabs.forEach((tab, index) => {
    expect(tab).toContain(`aria-label="${labels[index]}"`);
    expect(tab).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(tab).toContain('stroke-width="1.5"');
  });
});
