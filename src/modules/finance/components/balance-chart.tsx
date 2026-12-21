"use client";

import { useState } from "react";
import { money } from "../format";
import styles from "../dashboard.module.css";

export function BalanceChart({ values }: { values: number[] }) {
  const [selected, select] = useState<number | null>(null);
  const end = values.length - 1;
  const index = Math.min(selected ?? end, end);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const x = (day: number) => (day / end) * 600;
  const y = (amount: number) =>
    high === low ? 96 : 172 - (146 * (amount - low)) / (high - low);
  const path = values
    .map((amount, i) => (i ? "L" : "M") + x(i) + " " + y(amount))
    .join(" ");
  const active = values[index] ?? 0;
  const label = index === 0 ? "Inicio" : "Día " + index;

  return (
    <figure className={styles.trend}>
      <figcaption>
        Evolución del saldo{" "}
        <span>
          {label} · {money(active)}
        </span>
      </figcaption>
      <div className={styles.plot}>
        <svg
          aria-hidden="true"
          viewBox="0 0 600 190"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#a6adff" stopOpacity=".42" />
              <stop offset="1" stopColor="#a6adff" stopOpacity=".02" />
            </linearGradient>
          </defs>
          {[26, 99, 172].map((n) => (
            <path
              key={n}
              d={"M0 " + n + "h600"}
              stroke="#ffffff36"
              strokeDasharray="4 5"
            />
          ))}
          <path d={path + " L600 190 H0Z"} fill="url(#area)" />
          <path
            d={path}
            stroke="#bdc3ff"
            strokeWidth="3.5"
            strokeLinejoin="round"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={"M" + x(index) + " 0V190"}
            stroke="#ffffff80"
            strokeDasharray="3 4"
          />
        </svg>
        <i
          style={{
            left: (index / end) * 100 + "%",
            top: (y(active) / 190) * 100 + "%",
          }}
        />
        <input
          type="range"
          min={0}
          max={end}
          value={index}
          aria-label="Consultar saldo por día"
          aria-valuetext={label + " · " + money(active)}
          onChange={(e) => select(Number(e.target.value))}
          onPointerMove={(e) => {
            const bounds = e.currentTarget.getBoundingClientRect();
            select(
              Math.max(
                0,
                Math.round(((e.clientX - bounds.left) / bounds.width) * end),
              ),
            );
          }}
          onPointerLeave={() => select(null)}
        />
      </div>
      <div className={styles.axis}>
        {Array.from(
          new Set([
            0,
            Math.round(end / 4),
            Math.round(end / 2),
            Math.round(end * 0.75),
            end,
          ]),
        ).map((n) => (
          <span key={n}>{n || "Inicio"}</span>
        ))}
      </div>
    </figure>
  );
}
