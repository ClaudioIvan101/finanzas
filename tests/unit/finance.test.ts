import { expect, it, vi } from "vitest";
import { summarize, type Ledger } from "@/modules/finance/domain";
import { change, type Repository } from "@/modules/finance/application";

const a = crypto.randomUUID(),
  b = crypto.randomUUID();
const entry = {
  id: crypto.randomUUID(),
  account: a,
  name: "Lunch",
  date: "2026-03-01",
  amount: 101,
  kind: "expense",
  category: "Comida",
  destination: null,
} as const;
const ledger: Ledger = {
  accounts: [
    { id: a, name: "Cash", amount: 1000 },
    { id: b, name: "Bank", amount: 0 },
  ],
  entries: [
    entry,
    { ...entry, kind: "income", category: "Otros", date: "2026-02-28" },
    { ...entry, kind: "transfer", category: null, destination: b, amount: 200 },
  ],
  budgets: [],
  goals: [],
  categories: [],
};
it("includes prior balances but never counts transfers as spending or income", () => {
  const report = summarize(ledger, "2026-03");
  expect(report).toMatchObject({
    total: 1000,
    income: 0,
    expense: 101,
    spending: { Comida: 101 },
    balances: { [a]: 800, [b]: 200 },
  });
  expect(report.entries).toHaveLength(2);
});
const repo: Repository = { load: vi.fn(), write: vi.fn(async () => true) };
const create = {
  action: "create",
  resource: "entries",
  ...entry,
  amount: "0,29",
};
it("sends exact cents and only the authenticated owner", async () => {
  await change(repo, "alice", { ...create, userId: "bob" });
  expect(repo.write).toHaveBeenCalledWith("alice", { ...create, amount: 29 });
});
it.each([
  { amount: "-1" },
  { amount: "1.111" },
  { amount: "0" },
  { amount: "1e2" },
  { date: "2026-02-29" },
  { destination: b },
  { kind: "transfer", destination: a, category: null },
  { kind: "transfer", destination: null, category: null },
])("rejects invalid entries %j", async (data) => {
  vi.clearAllMocks();
  expect(await change(repo, "alice", { ...create, ...data })).toBe(false);
  expect(repo.write).not.toHaveBeenCalled();
});
it("guards against unsafe aggregates", () => {
  expect(() =>
    summarize(
      {
        ...ledger,
        accounts: [{ id: a, name: "A", amount: Number.MAX_SAFE_INTEGER }],
      },
      "2026-02",
    ),
  ).toThrow();
});
it("validates custom categories creation, update, deletion, and entry usage", async () => {
  vi.clearAllMocks();
  const catId = crypto.randomUUID();
  expect(
    await change(repo, "alice", {
      action: "create",
      resource: "categories",
      id: catId,
      name: "Mascotas",
      kind: "expense",
      icon: "heart-pulse",
    }),
  ).toBe(true);
  expect(repo.write).toHaveBeenLastCalledWith("alice", {
    action: "create",
    resource: "categories",
    id: catId,
    name: "Mascotas",
    kind: "expense",
    icon: "heart-pulse",
  });

  expect(
    await change(repo, "alice", {
      action: "update",
      resource: "categories",
      id: catId,
      name: "Veterinaria",
      kind: "both",
      icon: "",
    }),
  ).toBe(true);
  expect(repo.write).toHaveBeenLastCalledWith("alice", {
    action: "update",
    resource: "categories",
    id: catId,
    name: "Veterinaria",
    kind: "both",
    icon: null,
  });

  expect(
    await change(repo, "alice", {
      action: "delete",
      resource: "categories",
      id: catId,
    }),
  ).toBe(true);

  expect(
    await change(repo, "alice", {
      ...create,
      category: "Veterinaria",
    }),
  ).toBe(true);

  expect(
    await change(repo, "alice", {
      action: "create",
      resource: "categories",
      id: catId,
      name: " ",
      kind: "expense",
    }),
  ).toBe(false);
});
