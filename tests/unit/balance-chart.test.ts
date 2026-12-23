import { expect, it } from "vitest";
import { balanceSeries } from "@/modules/finance/balance-series";
import { summarize, type Entry } from "@/modules/finance/domain";
const entry: Entry = {
  id: "1",
  name: "Lunch",
  account: "a",
  amount: 200,
  date: "2024-02-02",
  kind: "expense",
  destination: null,
  category: "Comida",
};
it("reconstructs daily balances backwards from the selected month and ignores transfers", () => {
  const points = balanceSeries(
    [
      entry,
      { ...entry, date: "2024-02-01", kind: "income", amount: 400 },
      { ...entry, kind: "transfer", destination: "b", category: null },
    ],
    300,
    "2024-02",
    "2024-02-03",
  );
  expect(points).toEqual([100, 500, 300, 300]);
});
it("ends at today's balance without hiding scheduled entries from the full month", () => {
  expect(balanceSeries([], 100, "2024-02", "2024-03-10")).toHaveLength(30);
  const ledger = {
    accounts: [{ id: "a", name: "Cash", amount: 300 }],
    entries: [entry, { ...entry, id: "2", date: "2024-02-01" }],
    budgets: [],
    goals: [],
    categories: [],
  };
  const today = "2024-02-01";
  const report = summarize(ledger, "2024-02", today);
  expect(report).toMatchObject({
    total: 100,
    expense: 200,
    entries: [{ id: "2" }],
  });
  expect(balanceSeries(report.entries, report.total, "2024-02", today)).toEqual(
    [300, 100],
  );
  expect(summarize(ledger, "2024-02").entries).toHaveLength(2);
});
