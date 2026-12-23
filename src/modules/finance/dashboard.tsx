"use client";

import { useState } from "react";
import { summarize, type Ledger, type Resource } from "./domain";
import { Editor, type Selection } from "./editor";
import type { Section } from "./format";
import { AccountsView } from "./components/accounts-view";
import { BudgetsView } from "./components/budgets-view";
import { CategoriesView } from "./components/categories-view";
import { EntriesView } from "./components/entries-view";
import { FinanceHeader } from "./components/finance-header";
import { FinanceToolbar } from "./components/finance-toolbar";
import { GoalsView } from "./components/goals-view";
import { OverviewView } from "./components/overview-view";
import styles from "./dashboard.module.css";

export function Dashboard({
  ledger,
  today,
  preview = false,
}: {
  ledger: Ledger;
  today: string;
  preview?: boolean;
}) {
  const [section, setSection] = useState<Section>("overview");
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
    <div className={styles.dashboard}>
      <FinanceHeader
        preview={preview}
        activeSection={section}
        onSelectSection={setSection}
      />

      <main>
        <FinanceToolbar
          section={section}
          month={month}
          today={today}
          resource={resource}
          preview={preview}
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
            preview={preview}
            onEdit={handleEdit}
            onViewAllEntries={() => setSection("entries")}
          />
        )}

        {section === "entries" && (
          <EntriesView
            ledger={ledger}
            entries={report.entries}
            accounts={accounts}
            preview={preview}
            onEdit={handleEdit}
          />
        )}

        {section === "accounts" && (
          <AccountsView
            ledger={ledger}
            balances={report.balances}
            preview={preview}
            onEdit={handleEdit}
          />
        )}

        {section === "budgets" && (
          <BudgetsView
            budgets={report.budgets}
            spending={report.spending}
            categories={ledger.categories}
            preview={preview}
            onEdit={handleEdit}
          />
        )}

        {section === "categories" && (
          <CategoriesView
            categories={ledger.categories}
            entries={report.entries}
            preview={preview}
            onEdit={handleEdit}
          />
        )}

        {section === "goals" && (
          <GoalsView
            goals={ledger.goals}
            preview={preview}
            onEdit={handleEdit}
          />
        )}
      </main>

      {selection && (
        <Editor
          selection={selection}
          today={today}
          month={month}
          ledger={ledger}
          close={() => select(null)}
        />
      )}
    </div>
  );
}
