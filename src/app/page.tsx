import { Dashboard } from "@/modules/finance/dashboard";
import { defaultCategories, type Ledger } from "@/modules/finance/domain";

const demo: Ledger = {
  accounts: [
    { id: "bank", name: "Banco principal", amount: 25650000 },
    { id: "cash", name: "Efectivo", amount: 7240000 },
  ],
  entries: [
    {
      id: "1",
      account: "bank",
      kind: "expense",
      category: "Comida",
      name: "Supermercado",
      amount: 8270000,
      date: "2026-12-19",
      destination: null,
    },
    {
      id: "2",
      account: "cash",
      kind: "expense",
      category: "Transporte",
      name: "Carga de transporte",
      amount: 2490000,
      date: "2026-12-18",
      destination: null,
    },
    {
      id: "3",
      account: "bank",
      kind: "income",
      category: "Otros",
      name: "Proyecto independiente",
      amount: 21000000,
      date: "2026-12-15",
      destination: null,
    },
    {
      id: "4",
      account: "bank",
      kind: "transfer",
      category: null,
      name: "Retiro de efectivo",
      amount: 5000000,
      date: "2026-12-11",
      destination: "cash",
    },
    {
      id: "5",
      account: "bank",
      kind: "expense",
      category: "Servicios",
      name: "Internet",
      amount: 3180000,
      date: "2026-12-06",
      destination: null,
    },
    {
      id: "6",
      account: "bank",
      kind: "expense",
      category: "Vivienda",
      name: "Alquiler",
      amount: 15900000,
      date: "2026-12-04",
      destination: null,
    },
    {
      id: "7",
      account: "bank",
      kind: "income",
      category: "Sueldo",
      name: "Sueldo",
      amount: 103000000,
      date: "2026-12-02",
      destination: null,
    },
  ],
  budgets: [
    { id: "food", category: "Comida", amount: 12000000, month: "2026-12" },
  ],
  goals: [
    { id: "trip", name: "Viaje al sur", amount: 80000000, saved: 45000000 },
  ],
  categories: defaultCategories.map((c, index) => ({
    id: `cat-${index + 1}`,
    name: c.name,
    kind: c.kind,
    icon: c.icon,
  })),
};
export default function Home() {
  return <Dashboard ledger={demo} today="2026-12-21" preview />;
}
