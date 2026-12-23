import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { balanceSeries } from "../balance-series";
import type { Entry, Ledger, Resource, summarize } from "../domain";
import { money, sectionRoutes } from "../format";
import { BalanceChart } from "./balance-chart";
import { RecentEntriesTable } from "./recent-entries-table";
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
  const net = report.income - report.expense;
  const netState = net > 0 ? "positive" : net < 0 ? "negative" : "neutral";
  const flowTotal = report.income + report.expense;
  const incomePct =
    flowTotal > 0 ? Math.round((report.income / flowTotal) * 100) : 50;

  return (
    <div className="flex flex-col gap-5">
      {!ledger.accounts.length && (
        <section className={styles.notice}>
          <h2>Comenzá con una cuenta</h2>
          <p>
            Agregá tu efectivo o una cuenta bancaria con su saldo inicial en
            pesos argentinos. Luego registrá tu primer ingreso o gasto.
          </p>
        </section>
      )}

      <section className={`${styles.statement} !mb-0`} aria-label="Resumen del mes">
        <article className={styles.balanceCard}>
          <div className={styles.balanceTop}>
            <span className={styles.balanceLabel}>
              {month > currentMonth ? "Saldo proyectado" : "Saldo disponible"} ·
              ARS
            </span>
            {!preview && (
              <Link
                href={sectionRoutes.accounts}
                aria-label="Ver cuentas"
                className={styles.balanceAction}
              >
                <ArrowUpRight size={17} strokeWidth={2.1} />
              </Link>
            )}
          </div>

          <strong className={styles.balanceValue}>{money(report.total)}</strong>

          <div className={styles.balanceMeta}>
            <span className={styles.balancePill} data-state={netState}>
              {net > 0 ? (
                <TrendingUp size={13} aria-hidden="true" />
              ) : net < 0 ? (
                <TrendingDown size={13} aria-hidden="true" />
              ) : null}
              {net > 0 ? "+" : ""}
              {money(net)}
            </span>
            <span className={styles.balanceHint}>netos este mes</span>
          </div>
        </article>

        <div className={styles.statementRight}>
          <div className={styles.flowSummary}>
            <div className={styles.flowRow}>
              <div className={styles.flowStat}>
                <small>
                  <ArrowDownLeft size={14} className={styles.flowIncomeIcon} />
                  Ingresos
                </small>
                <span className={styles.flowIncomeValue}>
                  {money(report.income)}
                </span>
              </div>
              <div className={`${styles.flowStat} ${styles.flowStatEnd}`}>
                <small>
                  <ArrowUpRight size={14} className={styles.flowExpenseIcon} />
                  Gastos
                </small>
                <span>{money(report.expense)}</span>
              </div>
            </div>
            {flowTotal > 0 && (
              <div className={styles.flowRatio} aria-hidden="true">
                <span
                  className={styles.flowRatioIn}
                  style={{ width: `${incomePct}%` }}
                />
              </div>
            )}
          </div>

          <BalanceChart
            key={month}
            values={balanceSeries(report.entries, report.total, month, today)}
          />
        </div>
      </section>

      <RecentEntriesTable
        entries={entries}
        accounts={accounts}
        categories={ledger.categories}
        preview={preview}
        onEdit={onEdit}
        onViewAllEntries={onViewAllEntries}
      />

      <SpendingChart data={report.spending} total={report.expense} />
    </div>
  );
}
