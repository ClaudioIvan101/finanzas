import { Pencil, Wallet } from "lucide-react";
import type { Ledger, Resource } from "../domain";
import { money } from "../format";
import styles from "../dashboard.module.css";

export function AccountsView({
  ledger,
  balances,
  preview = false,
  onEdit,
}: {
  ledger: Ledger;
  balances: Record<string, number>;
  preview?: boolean;
  onEdit?: (resource: Resource, id: string) => void;
}) {
  return (
    <div className={styles.details}>
      <section className={styles.panel}>
        <div className={styles.row}>
          <h2>Cuentas</h2>
        </div>
        {!ledger.accounts.length && <p>Aún no tienes cuentas.</p>}
        {ledger.accounts.map((x) => (
          <div className={styles.item} key={x.id}>
            <span className={styles.transfer}>
              <Wallet size={19} />
            </span>
            <div>{x.name}</div>
            <b>{money(balances[x.id] ?? 0)}</b>
            {!preview && onEdit && (
              <button
                aria-label="Editar"
                onClick={() => onEdit("accounts", x.id)}
              >
                <Pencil size={16} />
              </button>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
