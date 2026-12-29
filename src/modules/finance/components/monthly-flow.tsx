"use client";

import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { money } from "../format";
import { BalanceChart } from "./balance-chart";
import styles from "../dashboard.module.css";

const percent = new Intl.NumberFormat("es-AR", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function MonthlyFlow({
  income,
  expense,
  values,
  month,
}: {
  income: number;
  expense: number;
  values: number[];
  month: string;
}) {
  const [daily, setDaily] = useState(false);
  const scale = Math.max(income, expense, 1);
  const rows = [
    { label: "Ingresos", amount: income, Icon: ArrowDownLeft },
    { label: "Gastos", amount: expense, Icon: ArrowUpRight },
  ];

  return (
    <article className={styles.statementRight} aria-label="Flujo del mes">
      <div className={styles.flowHeader}>
        <h2>Flujo del mes</h2>
        <div className={styles.flowSwitch} role="group" aria-label="Vista del flujo">
          <button type="button" aria-pressed={!daily} onClick={() => setDaily(false)}>
            Comparación
          </button>
          <button type="button" aria-pressed={daily} onClick={() => setDaily(true)}>
            Saldo diario
          </button>
        </div>
      </div>

      {daily ? (
        <BalanceChart key={month} values={values} />
      ) : (
        <div className={styles.flowSummary}>
          {rows.map(({ label, amount, Icon }) => (
            <div key={label}>
              <div className={styles.flowRow}>
                <span>
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </span>
                <strong>{money(amount)}</strong>
              </div>
              <div className={styles.flowTrack} aria-hidden="true">
                <span style={{ width: `${(amount / scale) * 100}%` }} />
              </div>
            </div>
          ))}
          <p className={styles.flowRatio}>
            {income > 0 ? (
              <>
                Gastos sobre ingresos
                <strong>{percent.format(expense / income)}</strong>
              </>
            ) : expense > 0 ? (
              "Sin ingresos este mes"
            ) : (
              "Sin ingresos ni gastos este mes"
            )}
          </p>
        </div>
      )}
    </article>
  );
}
