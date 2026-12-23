import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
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
  const net = report.income - report.expense;
  const netState = net > 0 ? "positive" : net < 0 ? "negative" : "neutral";
  const flowTotal = report.income + report.expense;
  const incomePct =
    flowTotal > 0 ? Math.round((report.income / flowTotal) * 100) : 50;

  return (
    <>
      {!ledger.accounts.length && (
        <section className={styles.notice}>
          <h2>Comenzá con una cuenta</h2>
          <p>
            Agregá tu efectivo o una cuenta bancaria con su saldo inicial en
            pesos argentinos. Luego registrá tu primer ingreso o gasto.
          </p>
        </section>
      )}

      <section className={styles.statement} aria-label="Resumen del mes">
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

      <div className={styles.grid}>
        <section className={styles.cardPanel}>
          <div className={styles.row}>
            <h2>Últimos movimientos</h2>
            {preview ? (
              <button
                className={`${styles.link} group`}
                onClick={onViewAllEntries}
              >
                Ver todo{" "}
                <ChevronRight
                  size={15}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </button>
            ) : (
              <Link
                className={`${styles.link} group`}
                href={sectionRoutes.entries}
              >
                Ver todo{" "}
                <ChevronRight
                  size={15}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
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

        <SpendingChart data={report.spending} total={report.expense} />
      </div>
    </>
  );
}
