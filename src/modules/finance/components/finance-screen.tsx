"use client";

import { useState } from "react";
import { summarize, type Ledger, type Resource } from "../domain";
import { Editor, type Selection } from "../editor";
import type { Section } from "../format";
import { AccountsView } from "./accounts-view";
import { BudgetsView } from "./budgets-view";
import { CategoriesView } from "./categories-view";
import { EntriesView } from "./entries-view";
import { FinanceToolbar } from "./finance-toolbar";
import { GoalsView } from "./goals-view";
import { OverviewView } from "./overview-view";

export function FinanceScreen({
  section,
  ledger,
  today,
}: {
  section: Section;
  ledger: Ledger;
  today: string;
}) {
  const [selection, select] = useState<Selection | null>(null);
  const [month, setMonth] = useState(today.slice(0, 7));

  const currentMonth = today.slice(0, 7);
  const through =
    section !== "entries" && month === currentMonth ? today : undefined;
  const report = summarize(ledger, month, through);
  const accounts = Object.fromEntries(
    ledger.accounts.map((a) => [a.id, a.name]),
  );
  const resource: Resource =
    section === "overview" || section === "entries"
      ? ledger.accounts.length
        ? "entries"
        : "accounts"
      : section;

  const handleEdit = (targetResource: Resource, id: string) =>
    select({ resource: targetResource, id });

  return (
    <main>
      <FinanceToolbar
        section={section}
        month={month}
        today={today}
        resource={resource}
        onChangeMonth={setMonth}
        onCreate={() => select({ resource, id: crypto.randomUUID() })}
      />

      {section === "overview" && (
        <OverviewView
          ledger={ledger}
          report={report}
          entries={report.entries.slice(0, 5)}
          accounts={accounts}
          month={month}
          today={today}
          onEdit={handleEdit}
        />
      )}

      {section === "entries" && (
        <EntriesView
          ledger={ledger}
          entries={report.entries}
          accounts={accounts}
          onEdit={handleEdit}
        />
      )}

      {section === "accounts" && (
        <AccountsView
          ledger={ledger}
          balances={report.balances}
          onEdit={handleEdit}
        />
      )}

      {section === "budgets" && (
        <BudgetsView
          budgets={report.budgets}
          spending={report.spending}
          categories={ledger.categories}
          onEdit={handleEdit}
        />
      )}

      {section === "categories" && (
        <CategoriesView
          categories={ledger.categories}
          entries={report.entries}
          onEdit={handleEdit}
        />
      )}

      {section === "goals" && (
        <GoalsView goals={ledger.goals} onEdit={handleEdit} />
      )}

      {selection && (
        <Editor
          selection={selection}
          today={today}
          month={month}
          ledger={ledger}
          close={() => select(null)}
        />
      )}
    </main>
  );
}
