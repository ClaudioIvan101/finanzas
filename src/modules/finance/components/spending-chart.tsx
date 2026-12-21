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
  const palette = groups.map((_, i) => {
    const intensity = 100 - (i * 78) / Math.max(groups.length - 1, 1);
    return "color-mix(in srgb,var(--primary) " + intensity + "%,white)";
  });
  const slices = groups.map(([, value], i) => {
    const start =
      (groups.slice(0, i).reduce((sum, item) => sum + item[1], 0) / total) *
      100;
    return (
      palette[i] + " " + start + "% " + (start + (value / total) * 100) + "%"
    );
  });

  return (
    <section className={styles.panel}>
      <h2>Gastos por categoría</h2>
      {total ? (
        <div className={styles.chart}>
          <div
            className={styles.ring}
            style={{ background: "conic-gradient(" + slices.join(",") + ")" }}
          >
            <span>
              {groups.length}
              <small>Categorías</small>
            </span>
          </div>
          <ul>
            {groups.map(([name, value], i) => (
              <li key={name}>
                <i style={{ background: palette[i] }} />
                {name}
                <span>{money(value)}</span>
                <b>{Math.round((value / total) * 100)}%</b>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p>Al registrar un gasto verás cómo se distribuye tu dinero.</p>
      )}
    </section>
  );
}
