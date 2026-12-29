import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { recentEntries, type Entry } from "@/modules/finance/domain";
import { RecentEntriesTable } from "@/modules/finance/components/recent-entries-table";

function entry(id: string, date: string, updatedAt?: number): Entry {
  return { id, name: id, date, updatedAt, account: "bank", destination: null,
    amount: 500, kind: "expense", category: "Comida" };
}

it("orders the monthly activity by last edit before limiting without reordering the ledger", () => {
  const entries = [
    entry("a", "2026-12-21", 10), entry("b", "2026-12-20", 20),
    entry("c", "2026-12-20", 30), entry("d", "2026-12-20", 40),
    entry("e", "2026-12-20", 50), entry("z", "2026-12-01", 60),
  ];
  expect(recentEntries(entries).map(x => x.id)).toEqual(["z", "e", "d", "c", "b"]);
  expect(entries[0].id).toBe("a");
});

it("breaks timestamp ties by transaction date then id for legacy and preview data", () => {
  const rows = [entry("c", "2026-12-02"), entry("a", "2026-12-01"), entry("b", "2026-12-02")];
  expect(recentEntries(rows).map(x => x.id)).toEqual(["b", "c", "a"]);
});

it("shows distinct saved movement, category and account icons with the category color", () => {
  const html = renderToStaticMarkup(createElement(RecentEntriesTable, {
    entries: [{ ...entry("Cafe", "2026-12-01"), icon: "coffee" }],
    accounts: { bank: "Banco" },
    accountIcons: { bank: "landmark" },
    categories: [{ id: "food", name: "Comida", kind: "expense", icon: "utensils", color: "coral" }],
    preview: true,
  }));
  expect(html).toContain("lucide-coffee");
  expect(html).toContain("lucide-utensils");
  expect(html).toContain("lucide-landmark");
  expect(html).toContain("#ff716b");
});
