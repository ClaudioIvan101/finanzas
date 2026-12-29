import { expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Editor } from "@/modules/finance/editor";
import { change } from "@/modules/finance/application";
import { budgetCategories } from "@/modules/finance/domain";
import { iconColors } from "@/modules/finance/icon-colors";

vi.mock("@/modules/finance/actions", () => ({ save: vi.fn() }));

const expense = { id: "1", name: "Food", kind: "expense" } as const;
const income = { id: "2", name: "Salary", kind: "income" } as const;
const mixed = { id: "3", name: "Other", kind: "both" } as const;

it("offers inline creation instead of an income fallback, including during editing", () => {
  const html = renderToStaticMarkup(createElement(Editor, {
    ledger: {
      accounts: [], entries: [], goals: [], categories: [income],
      budgets: [{ id: "budget", category: income.name, amount: 1000, month: "2026-12" }],
    },
    selection: { resource: "budgets", id: "budget" },
    month: "2026-12", today: "2026-12-01", close: vi.fn(),
  }));
  expect(html).not.toContain(income.name);
  expect(html).toContain("Necesitas una categoría de gasto para crear un presupuesto.");
  expect(html).toContain("Crear categoría");
  expect(html).toMatch(/type="submit" disabled/);
});

it("never substitutes income or seeded categories when none are eligible", () => {
  expect(budgetCategories([])).toEqual([]);
  expect(budgetCategories([income])).toEqual([]);
  expect(budgetCategories([income, expense, mixed])).toEqual(["Food", "Other"]);
});

it("includes a newly saved expense before the refresh, without duplicating it after", () => {
  expect(budgetCategories([income], "Food")).toEqual(["Food"]);
  expect(budgetCategories([expense], "Food")).toEqual(["Food"]);
});

it("only persists palette values for category icons", async () => {
  const repo = { load: vi.fn(), write: vi.fn(async () => true) };
  const input = {
    ...expense, id: crypto.randomUUID(), resource: "categories", action: "create",
  };
  expect(iconColors).toHaveLength(8);
  for (const color of iconColors) {
    expect(await change(repo, "alice", { ...input, color })).toBe(true);
    expect(repo.write).toHaveBeenLastCalledWith("alice", { ...input, color });
  }
  expect(await change(repo, "alice", { ...input, color: "red;display:none" })).toBe(false);
  expect(repo.write).toHaveBeenCalledTimes(8);
});
