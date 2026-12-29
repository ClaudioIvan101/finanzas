import { z } from "zod";
import { type Ledger } from "./domain";
import { financeIconIds } from "./icons";
import { iconColors } from "./icon-colors";

const cents = z
  .string()
  .trim()
  .regex(/^-?\d{1,11}([.,]\d{1,2})?$/)
  .transform((value) => {
    const [units, fraction = ""] = value.replace(",", ".").split(".");
    return Number(units + fraction.padEnd(2, "0"));
  });
const positive = cents.pipe(z.number().positive());
const base = {
  id: z.uuid(),
  action: z.enum(["create", "update"]),
  amount: positive,
};
const name = z.string().trim().min(1).max(70);
const category = z.string().trim().min(1).max(70);
const categoryKind = z.enum(["expense", "income", "both"]);
const icon = z.preprocess(
  (value) => (value === "" ? null : value),
  z.enum(financeIconIds).nullable().optional(),
);
const command = z.union([
  z.object({
    action: z.literal("delete"),
    resource: z.enum(["entries", "accounts", "budgets", "goals", "categories"]),
    id: z.uuid(),
  }),
  z.object({
    id: z.uuid(),
    action: z.enum(["create", "update"]),
    resource: z.literal("categories"),
    name,
    kind: categoryKind,
    color: z.enum(iconColors).nullish(),
    icon,
  }),
  z.object({
    ...base,
    resource: z.literal("accounts"),
    name,
    amount: cents,
    icon,
  }),
  z.object({
    ...base,
    resource: z.literal("goals"),
    name,
    saved: cents.pipe(z.number().nonnegative()),
  }),
  z.object({
    ...base,
    resource: z.literal("budgets"),
    category,
    month: z.string().regex(/^[1-9]\d{3}-(0[1-9]|1[0-2])$/),
    icon,
  }),
  z
    .object({
      ...base,
      resource: z.literal("entries"),
      name,
      account: z.uuid(),
      destination: z.uuid().nullable(),
      date: z.iso.date().refine((d) => d >= "1000-01-01"),
      category: category.nullable(),
      kind: z.enum(["income", "expense", "transfer"]),
      icon,
    })
    .refine((e) =>
      e.kind === "transfer"
        ? e.destination !== null &&
          e.destination !== e.account &&
          e.category === null
        : e.destination === null && e.category !== null,
    ),
]);
export type Command = z.infer<typeof command>;
export interface Repository {
  load(userId: string): Promise<Ledger>;
  write(userId: string, value: Command): Promise<boolean>;
}

export async function change(repo: Repository, userId: string, input: unknown) {
  const parsed = command.safeParse(input);
  if (!parsed.success || !userId) return false;
  return repo.write(userId, parsed.data);
}
