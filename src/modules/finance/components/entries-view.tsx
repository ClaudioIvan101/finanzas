"use client";

import { useState } from "react";
import { ListFilter } from "lucide-react";
import type { Entry, Ledger, Resource } from "../domain";
import { entryTypes } from "../format";
import { EntryList } from "./entry-list";
import styles from "../dashboard.module.css";

export function EntriesView({
  ledger,
  entries,
  accounts,
  preview = false,
  onEdit,
}: {
  ledger: Ledger;
  entries: Entry[];
  accounts: Record<string, string>;
  preview?: boolean;
  onEdit?: (resource: Resource, id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [account, setAccount] = useState("");

  const filtered = entries.filter(
    (x) =>
      (!filter || x.kind === filter) &&
      (!account || account === x.account || account === x.destination) &&
      (x.name + " " + (x.category ?? ""))
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );

  return (
    <section className={styles.details}>
      <div className={styles.panel}>
        <div className={styles.row}>
          <h2>Movimientos</h2>
          <span className={styles.subtleMeta}>
            {filtered.length}{" "}
            {filtered.length === 1 ? "registro" : "registros"}
          </span>
        </div>

        <div className={styles.filters}>
          <ListFilter size={17} className="shrink-0 text-muted-foreground" />
          <input
            aria-label="Buscar"
            placeholder="Buscar descripción o categoría"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            className="choice-field"
            aria-label="Tipo"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">Todos los tipos</option>
            {Object.entries(entryTypes).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select
            className="choice-field"
            aria-label="Cuenta"
            value={account}
            onChange={(e) => setAccount(e.target.value)}
          >
            <option value="">Todas las cuentas</option>
            {ledger.accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        <EntryList
          entries={filtered}
          accounts={accounts}
          categories={ledger.categories}
          preview={preview}
          onEdit={onEdit}
        />
      </div>
    </section>
  );
}
