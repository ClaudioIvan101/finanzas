import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { MonthlyFlow } from "@/modules/finance/components/monthly-flow";
import { money } from "@/modules/finance/format";

it.each([
  [20000, 10100, "50,5", "100%", "50.5%"],
  [10000, 20000, "200", "50%", "100%"],
  [0, 20000, "Sin ingresos", "0%", "100%"],
  [0, 0, "Sin ingresos ni gastos", "0%", "0%"],
] as const)("compares income %i with expense %i on one scale", (income, expense, ratio, earned, spent) => {
  const html = renderToStaticMarkup(createElement(MonthlyFlow, {
    income, expense, values: [0, income - expense], month: "2026-12",
  }));
  expect(html).toContain(money(income));
  expect(html).toContain(money(expense));
  expect(html).toContain(income ? ratio + "%" : ratio);
  expect(html.match(/width:[\d.]+%/g)).toEqual([`width:${earned}`, `width:${spent}`]);
  expect(html).toContain("Saldo diario");
  expect(html).not.toMatch(/NaN|Infinity/);
});
