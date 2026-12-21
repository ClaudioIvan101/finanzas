import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, ChevronRight } from "lucide-react";
import { balanceSeries } from "../balance-series";
import type { Entry, Ledger, Resource, summarize } from "../domain";
import { money, sectionRoutes } from "../format";
import { BalanceChart } from "./balance-chart";
import { EntryList } from "./entry-list";
import { SpendingChart } from "./spending-chart";
import styles from "../dashboard.module.css";

export function OverviewView({
  ledger,
  report,
  entries,
  accounts,
  month,
  today,
  preview = false,
  onEdit,
  onViewAllEntries,
}: {
  ledger: Ledger;
  report: ReturnType<typeof summarize>;
  entries: Entry[];
  accounts: Record<string, string>;
  month: string;
  today: string;
  preview?: boolean;
  onEdit?: (resource: Resource, id: string) => void;
  onViewAllEntries?: () => void;
}) {
  const currentMonth = today.slice(0, 7);

  return (
    <>
      {!ledger.accounts.length && (
        <section className={styles.panel}>
          <h2>Comienza con una cuenta</h2>
          <p>
            Agrega tu efectivo o una cuenta bancaria con su saldo inicial en
            pesos argentinos. Luego registra tu primer ingreso o gasto.
          </p>
        </section>
      )}

      <section className={styles.hero}>
        <div>
          <small>
            {month > currentMonth ? "Saldo proyectado" : "Saldo total"} · ARS
          </small>
          <strong>{money(report.total)}</strong>
          <span className={styles.net}>
            {report.income > report.expense ? "+" : ""}
            {money(report.income - report.expense)} netos este mes
          </span>
          <div className={styles.flows}>
            <div>
              <small>
                <ArrowDownLeft size={18} />
                Ingresos
              </small>
              {money(report.income)}
            </div>
            <div>
              <small>
                <ArrowUpRight size={18} />
                Gastos
              </small>
              {money(report.expense)}
            </div>
          </div>
        </div>
        <BalanceChart
          key={month}
          values={balanceSeries(report.entries, report.total, month, today)}
        />
      </section>

      <div className={styles.grid}>
        <SpendingChart data={report.spending} total={report.expense} />

        <section className={styles.panel}>
          <div className={styles.row}>
            <h2>Últimos movimientos</h2>
            {preview ? (
              <button className={styles.link} onClick={onViewAllEntries}>
                Ver todo <ChevronRight size={15} />
              </button>
            ) : (
              <Link className={styles.link} href={sectionRoutes.entries}>
                Ver todo <ChevronRight size={15} />
              </Link>
            )}
          </div>
          <EntryList
            entries={entries}
            accounts={accounts}
            preview={preview}
            onEdit={onEdit}
          />
        </section>
      </div>
    </>
  );
}
