import { money } from "../format";
import styles from "../dashboard.module.css";

export function SpendingChart({
  data,
  total,
}: {
  data: Record<string, number>;
  total: number;
}) {
  const groups = Object.entries(data).sort((a, b) => b[1] - a[1]);

  return (
    <section className={styles.cardPanel}>
      <div className={styles.row}>
        <h2>Gastos del mes</h2>
        {total > 0 && (
          <span className={styles.subtleMeta}>{money(total)}</span>
        )}
      </div>

      {total ? (
        <ul className={styles.bars} aria-label="Gastos por categoría">
          {groups.map(([name, value], i) => {
            const pct = Math.round((value / total) * 100);
            const widthPct = Math.max(4, Math.round((value / total) * 100));
            const opacity = Math.max(0.38, 1 - i * 0.16);
            return (
              <li key={name} className={styles.barItem}>
                <div className={styles.barHead}>
                  <span className={styles.catName}>{name}</span>
                  <span className={styles.barValues}>
                    <strong>{money(value)}</strong>
                    <small>{pct}%</small>
                  </span>
                </div>
                <div className={styles.barTrack} aria-hidden="true">
                  <div
                    className={styles.barFill}
                    style={{ width: `${widthPct}%`, opacity }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={styles.emptyText}>
          Al registrar un gasto verás cómo se distribuye tu dinero.
        </p>
      )}
    </section>
  );
}
