import { Pencil, Target } from "lucide-react";
import type { Ledger, Resource } from "../domain";
import { money } from "../format";
import { getFinanceIcon, type FinanceIconId } from "../icons";
import { iconStyle, type IconColor } from "../icon-colors";

function BudgetCard({
  title,
  spent,
  limit,
  icon,
  color,
  onEdit,
}: {
  title: string;
  spent: number;
  limit: number;
  icon?: FinanceIconId | null;
  color?: IconColor | null;
  onEdit?: () => void;
}) {
  const Icon = getFinanceIcon(icon)?.component ?? Target;
  const remaining = limit - spent;
  const isOver = remaining < 0;
  const percent =
    limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;

  return (
    <article className="flex flex-col justify-between rounded-[20px] border border-border bg-card p-5 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-primary/40">
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-muted-foreground">
          {title}
        </span>

        <div className="flex items-center gap-1.5">
          {onEdit && (
            <button
              type="button"
              aria-label={`Editar ${title}`}
              onClick={onEdit}
              className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-ink active:scale-95"
            >
              <Pencil size={15} />
            </button>
          )}
          <span
            style={iconStyle(color)}
            aria-hidden="true"
            className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl ${
              isOver
                ? "bg-destructive/10 text-destructive"
                : "bg-accent text-ink"
            }`}
          >
            <Icon size={18} strokeWidth={1.9} />
          </span>
        </div>
      </div>

      <p className="mt-4 text-[1.65rem] leading-tight font-bold tracking-[-0.03em] text-foreground tabular-nums">
        {money(spent)}
      </p>

      <div className="mt-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-muted-foreground">Límite mensual</span>
          <span className="font-semibold text-foreground tabular-nums">
            {money(limit)}
          </span>
        </div>

        <div
          role="progressbar"
          aria-label={title}
          aria-valuemin={0}
          aria-valuemax={limit}
          aria-valuenow={Math.min(spent, limit)}
          className="h-2 w-full overflow-hidden rounded-full bg-secondary"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isOver ? "bg-destructive" : "bg-primary"
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <span
            className={
              isOver ? "font-medium text-destructive" : "text-muted-foreground"
            }
          >
            {isOver ? "Excedido" : "Disponible"}
          </span>
          <span
            className={`font-semibold tabular-nums ${
              isOver ? "text-destructive" : "text-foreground"
            }`}
          >
            {money(Math.abs(remaining))}
          </span>
        </div>
      </div>
    </article>
  );
}

export function BudgetsView({
  budgets,
  spending,
  categories = [],
  preview = false,
  onEdit,
}: {
  budgets: Ledger["budgets"];
  spending: Record<string, number>;
  categories?: Ledger["categories"];
  preview?: boolean;
  onEdit?: (resource: Resource, id: string) => void;
}) {
  if (!budgets.length) {
    return (
      <section className="rounded-[20px] border border-border bg-card p-8 text-center">
        <span
          aria-hidden="true"
          className="mx-auto mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-accent text-ink"
        >
          <Target size={20} strokeWidth={1.9} />
        </span>
        <h2 className="text-base font-semibold text-foreground">
          Aún no definiste presupuestos
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Creá límites de gasto para controlar tu mes por categoría.
        </p>
      </section>
    );
  }

  const totalLimit = budgets.reduce((sum, budget) => sum + budget.amount, 0);
  const totalSpent = budgets.reduce(
    (sum, budget) => sum + (spending[budget.category] ?? 0),
    0,
  );

  const categoryIcons = new Map(
    categories.map((category) => [category.name, category]),
  );

  return (
    <section
      aria-label="Presupuestos"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {budgets.length > 1 && (
        <BudgetCard
          title="Presupuesto general"
          spent={totalSpent}
          limit={totalLimit}
        />
      )}

      {budgets.map((budget) => (
        <BudgetCard
          key={budget.id}
          title={budget.category}
          spent={spending[budget.category] ?? 0}
          limit={budget.amount}
          icon={budget.icon ?? categoryIcons.get(budget.category)?.icon}
          color={categoryIcons.get(budget.category)?.color}
          onEdit={
            !preview && onEdit
              ? () => onEdit("budgets", budget.id)
              : undefined
          }
        />
      ))}
    </section>
  );
}
