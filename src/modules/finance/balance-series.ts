import type { Entry } from "./domain";

export function balanceSeries(
  entries: Entry[],
  total: number,
  month: string,
  today: string,
) {
  const end = new Date(month + "-01T00:00:00Z");
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  const cutoff = today.startsWith(month)
    ? Number(today.slice(-2))
    : end.getUTCDate();
  const last = entries.reduce(
    (max, item) => Math.max(max, Number(item.date.slice(-2))),
    cutoff,
  );
  const daily = Array<number>(last + 1).fill(0);
  for (const entry of entries) {
    if (entry.kind === "transfer") continue;
    const day = Number(entry.date.slice(-2));
    daily[day] =
      (daily[day] ?? 0) +
      (entry.kind === "income" ? entry.amount : -entry.amount);
  }
  let balance = total;
  for (let day = last; day >= 0; day--) {
    const change = daily[day] ?? 0;
    daily[day] = balance;
    balance -= change;
  }
  return daily;
}
