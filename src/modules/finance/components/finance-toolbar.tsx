import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import type { Resource } from "../domain";
import {
  actionLabels,
  formatMonthName,
  sections,
  shiftMonth,
  type Section,
} from "../format";
import styles from "../dashboard.module.css";

export function FinanceToolbar({
  section,
  month,
  today,
  resource,
  preview = false,
  onChangeMonth,
  onCreate,
}: {
  section: Section;
  month: string;
  today: string;
  resource: Resource;
  preview?: boolean;
  onChangeMonth: (nextMonth: string) => void;
  onCreate?: () => void;
}) {
  const overview = section === "overview";
  const currentMonth = today.slice(0, 7);
  const monthName = formatMonthName(month);

  return (
    <div className={styles.toolbar}>
      <h1>
        {overview ? "Mis finanzas" : sections[section]}
        {month > currentMonth && section !== "goals" && " · Proyección"}
      </h1>
      {preview && <span className={styles.example}>Datos de ejemplo</span>}
      {section !== "goals" && (
        <div className={styles.month}>
          <button
            aria-label="Mes anterior"
            disabled={month === "1000-01"}
            onClick={() => onChangeMonth(shiftMonth(month, -1))}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            title="Volver al mes actual"
            onClick={() => onChangeMonth(currentMonth)}
          >
            {monthName}
          </button>
          <button
            aria-label="Mes siguiente"
            disabled={month === "9999-12"}
            onClick={() => onChangeMonth(shiftMonth(month, 1))}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
      {preview ? (
        <Link className={styles.primary} href="/register">
          Crear mi cuenta <ArrowUpRight size={18} />
        </Link>
      ) : (
        <button className={styles.primary} onClick={onCreate}>
          <Plus size={18} />
          {actionLabels[resource]}
        </button>
      )}
    </div>
  );
}
