import { money } from "../finance/format";

export const assistants = ["Menta", "Sol", "Nube"] as const;
export type Assistant = (typeof assistants)[number];
export type BotRequest = { text: string; assistant: Assistant };
export type BotTransport = (request: BotRequest, signal: AbortSignal) => Promise<string>;

export function simulate(text: string) {
  const input = text.toLocaleLowerCase("es-AR").normalize("NFD").replace(/\p{M}/gu, "");
  if (/saldo|disponible|cuanto tengo/.test(input)) {
    return "Saldo de ejemplo: " + money(359076000) + " entre todas las cuentas.";
  }
  if (/cuanto gast|mis gastos|resumen|este mes/.test(input)) {
    return "Este mes, en el ejemplo, ingresaron " + money(228500000) +
      " y los gastos sumaron " + money(115424000) + ". El resultado fue de +" + money(113076000) + ".";
  }
  const income = /cobre|ingreso|recibi/.test(input);
  if (income || /gast|pague|compre/.test(input)) {
    const raw = input.match(/\d[\d.,]*/)?.[0].replace(/[.,]$/, "");
    if (!raw || !/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(raw)) {
      return "Escribí el movimiento con su importe. Por ejemplo: «Gasté $ 8.500 en comida».";
    }
    const cents = Math.round(Number(raw.replaceAll(".", "").replace(",", ".")) * 100);
    if (!Number.isSafeInteger(cents) || cents <= 0) return "Indicá un importe válido mayor que cero.";
    return `Vista previa: ${income ? "ingreso" : "gasto"} de ${money(cents)}. No se guardó ningún movimiento.`;
  }
  return "Podés consultar el saldo de ejemplo, ver el resumen del mes o probar con «Gasté $ 8.500 en comida».";
}

export const demoTransport: BotTransport = async ({ text }, signal) => {
  await new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, 450);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve();
    }, { once: true });
  });
  signal.throwIfAborted();
  return simulate(text);
};
