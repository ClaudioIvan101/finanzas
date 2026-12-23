"use client";

import { useState } from "react";
import { money } from "../format";
import styles from "../dashboard.module.css";

export function BalanceChart({ values }: { values: number[] }) {
  const [selected, select] = useState<number | null>(null);
  const end = Math.max(values.length - 1, 1);
  const index = Math.min(selected ?? end, values.length - 1);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const width = 480;
  const height = 74;
  const padY = 8;
  const x = (day: number) => (day / end) * width;
  const y = (amount: number) =>
    high === low
      ? height / 2
      : height - padY - ((height - padY * 2) * (amount - low)) / (high - low);
  const path = values
    .map(
      (amount, i) =>
        (i ? "L" : "M") + x(i).toFixed(1) + " " + y(amount).toFixed(1),
    )
    .join(" ");
  const active = values[index] ?? 0;
  const label = index === 0 ? "Inicio" : "Día " + index;

  return (
    <figure className={styles.trend}>
      <figcaption>
        <span className={styles.trendLabel}>Evolución diaria</span>
        <span className={styles.trendValue}>
          {label} · {money(active)}
        </span>
      </figcaption>
      <div className={styles.plot}>
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="balanceArea" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="var(--ink)" stopOpacity=".18" />
              <stop offset="1" stopColor="var(--ink)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d={`M0 ${height - 1}h${width}`}
            stroke="var(--border)"
          />
          <path d={`${path} L${width} ${height} H0Z`} fill="url(#balanceArea)" />
          <path
            d={path}
            stroke="var(--ink)"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={`M${x(index).toFixed(1)} 0V${height}`}
            stroke="var(--ink)"
            strokeOpacity=".22"
            strokeDasharray="2 3"
          />
        </svg>
        <i
          style={{
            left: (index / end) * 100 + "%",
            top: (y(active) / height) * 100 + "%",
          }}
        />
        <input
          type="range"
          min={0}
          max={Math.max(values.length - 1, 0)}
          value={index}
          aria-label="Consultar saldo por día"
          aria-valuetext={label + " · " + money(active)}
          onChange={(e) => select(Number(e.target.value))}
          onPointerMove={(e) => {
            const bounds = e.currentTarget.getBoundingClientRect();
            select(
              Math.max(
                0,
                Math.min(
                  values.length - 1,
                  Math.round(((e.clientX - bounds.left) / bounds.width) * end),
                ),
              ),
            );
          }}
          onPointerLeave={() => select(null)}
        />
      </div>
    </figure>
  );
}
