import { Flag, Pencil } from "lucide-react";
import type { Ledger, Resource } from "../domain";
import { money } from "../format";

export function GoalsView({
  goals,
  preview = false,
  onEdit,
}: {
  goals: Ledger["goals"];
  preview?: boolean;
  onEdit?: (resource: Resource, id: string) => void;
}) {
  if (!goals.length) {
    return (
      <section className="rounded-[20px] border border-border bg-card p-8 text-center">
        <span
          aria-hidden="true"
          className="mx-auto mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-accent text-ink"
        >
          <Flag size={20} strokeWidth={1.9} />
        </span>
        <h2 className="text-base font-semibold text-foreground">
          Aún no definiste metas
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Establecé un objetivo de ahorro y seguí tu avance manualmente.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Metas"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {goals.map((goal) => {
        const remaining = Math.max(goal.amount - goal.saved, 0);
        const percent =
          goal.amount > 0
            ? Math.min(100, Math.round((goal.saved / goal.amount) * 100))
            : 0;
        const reached = goal.saved >= goal.amount;

        return (
          <article
            key={goal.id}
            className="flex flex-col justify-between rounded-[20px] border border-border bg-card p-5 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-primary/40"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-sm font-medium text-muted-foreground">
                {goal.name}
              </span>
              <div className="flex items-center gap-1.5">
                {!preview && onEdit && (
                  <button
                    type="button"
                    aria-label={`Editar ${goal.name}`}
                    onClick={() => onEdit("goals", goal.id)}
                    className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-ink active:scale-95"
                  >
                    <Pencil size={15} />
                  </button>
                )}
                <span
                  aria-hidden="true"
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-ink"
                >
                  <Flag size={18} strokeWidth={1.9} />
                </span>
              </div>
            </div>

            <p className="mt-4 text-[1.65rem] leading-tight font-bold tracking-[-0.03em] text-foreground tabular-nums">
              {money(goal.saved)}
            </p>

            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Objetivo</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {money(goal.amount)}
                </span>
              </div>

              <div
                role="progressbar"
                aria-label={goal.name}
                aria-valuemin={0}
                aria-valuemax={goal.amount}
                aria-valuenow={Math.min(goal.saved, goal.amount)}
                className="h-2 w-full overflow-hidden rounded-full bg-secondary"
              >
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">
                  {reached ? "Objetivo alcanzado" : "Restante"}
                </span>
                <span
                  className={`font-semibold tabular-nums ${
                    reached ? "text-ink" : "text-foreground"
                  }`}
                >
                  {reached ? "100%" : money(remaining)}
                </span>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
