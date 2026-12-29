import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Pencil,
} from "lucide-react";
import type { CategoryItem, Entry, Resource } from "../domain";
import { entryTypes, money } from "../format";
import { getFinanceIcon } from "../icons";
import { iconStyle } from "../icon-colors";
import styles from "../dashboard.module.css";

export function EntryList({
  entries,
  accounts,
  categories = [],
  preview = false,
  onEdit,
}: {
  entries: Entry[];
  accounts: Record<string, string>;
  categories?: CategoryItem[];
  preview?: boolean;
  onEdit?: (resource: Resource, id: string) => void;
}) {
  if (!entries.length) {
    return <p>No hay movimientos para esta selección.</p>;
  }

  const categoryIcons = new Map(
    categories.map((category) => [category.name, category]),
  );

  return entries.map((x) => {
    const category = x.category ? categoryIcons.get(x.category) : null;
    const custom = getFinanceIcon(x.icon ?? category?.icon);
    const Icon =
      custom?.component ??
      (x.kind === "income"
        ? ArrowDownLeft
        : x.kind === "expense"
          ? ArrowUpRight
          : ArrowLeftRight);

    return (
      <div key={x.id} className={styles.item}>
        <span style={iconStyle(category?.color)} className={styles[x.kind]} title={custom?.label ?? entryTypes[x.kind]}>
          <Icon size={19} />
        </span>
        <div>
          {x.name}
          <small>
            {x.date.slice(8)}/{x.date.slice(5, 7)} · {accounts[x.account]}{" "}
            {x.destination
              ? "→ " + accounts[x.destination]
              : "· " + x.category}
          </small>
        </div>
        <b className={x.kind === "income" ? styles.positive : ""}>
          {x.kind === "income" ? "+" : x.kind === "expense" ? "−" : ""}
          {money(x.amount)}
        </b>
        {!preview && onEdit && (
          <button aria-label="Editar" onClick={() => onEdit("entries", x.id)}>
            <Pencil size={16} />
          </button>
        )}
      </div>
    );
  });
}
