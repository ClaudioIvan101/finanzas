import { Pencil, Wallet } from "lucide-react";
import type { Ledger, Resource } from "../domain";
import { money } from "../format";
import { getFinanceIcon } from "../icons";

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
  if (!ledger.accounts.length) {
    return (
      <section className="rounded-[20px] border border-border bg-card p-8 text-center">
        <span
          aria-hidden="true"
          className="mx-auto mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-accent text-ink"
        >
          <Wallet size={20} strokeWidth={1.9} />
        </span>
        <h2 className="text-base font-semibold text-foreground">
          Aún no tenés cuentas
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Agregá tu efectivo o una cuenta bancaria para empezar.
        </p>
      </section>
    );
  }

  const totalBalance = ledger.accounts.reduce(
    (sum, account) => sum + (balances[account.id] ?? 0),
    0,
  );

  return (
    <section
      aria-label="Cuentas"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {ledger.accounts.length > 1 && (
        <article className="flex flex-col justify-between rounded-[20px] border border-border bg-card p-5 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-primary/40">
          <div className="flex items-start justify-between gap-3">
            <span className="text-sm font-medium text-muted-foreground">
              Total en cuentas
            </span>
            <span
              aria-hidden="true"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-ink"
            >
              <Wallet size={18} strokeWidth={1.9} />
            </span>
          </div>

          <p className="mt-4 text-[1.65rem] leading-tight font-bold tracking-[-0.03em] text-foreground tabular-nums">
            {money(totalBalance)}
          </p>

          <p className="mt-3 text-xs text-muted-foreground">
            {ledger.accounts.length} cuentas activas · ARS
          </p>
        </article>
      )}

      {ledger.accounts.map((account) => {
        const Icon = getFinanceIcon(account.icon)?.component ?? Wallet;
        return (
          <article
            key={account.id}
            className="flex flex-col justify-between rounded-[20px] border border-border bg-card p-5 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-primary/40"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-sm font-medium text-muted-foreground">
                {account.name}
              </span>
              <div className="flex items-center gap-1.5">
                {!preview && onEdit && (
                  <button
                    type="button"
                    aria-label={`Editar ${account.name}`}
                    onClick={() => onEdit("accounts", account.id)}
                    className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-ink active:scale-95"
                  >
                    <Pencil size={15} />
                  </button>
                )}
                <span
                  aria-hidden="true"
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-ink"
                >
                  <Icon size={18} strokeWidth={1.9} />
                </span>
              </div>
            </div>

            <p className="mt-4 text-[1.65rem] leading-tight font-bold tracking-[-0.03em] text-foreground tabular-nums">
              {money(balances[account.id] ?? 0)}
            </p>

            <p className="mt-3 text-xs text-muted-foreground">
              Saldo disponible
            </p>
          </article>
        );
      })}
    </section>
  );
}
