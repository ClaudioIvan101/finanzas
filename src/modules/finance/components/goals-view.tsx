import { Pencil } from "lucide-react";
import type { Ledger, Resource } from "../domain";
import { money } from "../format";
import styles from "../dashboard.module.css";

export function GoalsView({
  goals,
  preview = false,
  onEdit,
}: {
  goals: Ledger["goals"];
  preview?: boolean;
  onEdit?: (resource: Resource, id: string) => void;
}) {
  return (
    <div className={styles.details}>
      <section className={styles.panel}>
        <div className={styles.row}>
          <h2>Metas</h2>
        </div>
        {!goals.length && <p>Establece una meta de ahorro.</p>}
        {goals.map((x) => (
          <div key={x.id} className={styles.progress} data-over={false}>
            <div className={styles.row}>
              <b>{x.name}</b>
              {!preview && onEdit && (
                <button
                  aria-label="Editar"
                  onClick={() => onEdit("goals", x.id)}
                >
                  <Pencil size={16} />
                </button>
              )}
            </div>
            <progress
              value={Math.min(x.saved, x.amount)}
              max={x.amount}
              aria-label={x.name}
            />
            <small>
              {money(x.saved)} de {money(x.amount)}
            </small>
          </div>
        ))}
      </section>
    </div>
  );
}
