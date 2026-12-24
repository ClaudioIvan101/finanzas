import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { FinanceHeader } from "@/modules/finance/components/finance-header";
import { sections } from "@/modules/finance/format";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));
vi.mock("@/components/auth/user/user-button", () => ({ UserButton: () => null }));
vi.mock("@/components/theme-picker", () => ({ ThemePicker: () => null }));

it.each([true, false])("keeps a labeled, decorative icon per tab (preview: %s)", (preview) => {
  const html = renderToStaticMarkup(createElement(FinanceHeader, { preview }));
  const nav = html.split("<nav")[1].split("</nav>")[0];
  const tabs = nav.match(/<(?:button|a)\b.*?<\/(?:button|a)>/g) ?? [];
  expect(tabs).toHaveLength(Object.keys(sections).length);
  tabs.forEach((tab, index) => {
    expect(tab).toContain(Object.values(sections)[index]);
    expect(tab).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(tab).toContain('stroke-width="1.5"');
  });
});
