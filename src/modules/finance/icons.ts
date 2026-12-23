import {
  ArrowLeftRight,
  BadgeDollarSign,
  Banknote,
  Briefcase,
  Bus,
  Car,
  CircleDollarSign,
  Coffee,
  Coins,
  CreditCard,
  Dumbbell,
  Fuel,
  Gamepad2,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  Music,
  PiggyBank,
  Plane,
  Repeat,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Tag,
  Target,
  TrendingUp,
  Utensils,
  Wallet,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";

export const financeIconIds = [
  "wallet",
  "landmark",
  "credit-card",
  "banknote",
  "piggy-bank",
  "coins",
  "circle-dollar-sign",
  "badge-dollar-sign",
  "briefcase",
  "trending-up",
  "shopping-cart",
  "shopping-bag",
  "utensils",
  "coffee",
  "home",
  "zap",
  "wifi",
  "smartphone",
  "car",
  "bus",
  "fuel",
  "plane",
  "heart-pulse",
  "graduation-cap",
  "dumbbell",
  "gamepad-2",
  "gift",
  "music",
  "target",
  "tag",
  "repeat",
  "arrow-left-right",
] as const;

export type FinanceIconId = (typeof financeIconIds)[number];

export interface FinanceIconMeta {
  id: FinanceIconId;
  label: string;
  keywords: string;
  component: LucideIcon;
}

export const financeIcons: FinanceIconMeta[] = [
  { id: "wallet", label: "Billetera", keywords: "efectivo cuenta plata", component: Wallet },
  { id: "landmark", label: "Banco", keywords: "banco entidad cuenta caja", component: Landmark },
  { id: "credit-card", label: "Tarjeta", keywords: "credito debito visa master", component: CreditCard },
  { id: "banknote", label: "Efectivo", keywords: "billete cash plata", component: Banknote },
  { id: "piggy-bank", label: "Ahorro", keywords: "alcancia meta guardar", component: PiggyBank },
  { id: "coins", label: "Monedas", keywords: "cambio ahorro dinero", component: Coins },
  { id: "circle-dollar-sign", label: "Dólares", keywords: "usd divisa moneda", component: CircleDollarSign },
  { id: "badge-dollar-sign", label: "Ingreso", keywords: "sueldo cobro bono", component: BadgeDollarSign },
  { id: "briefcase", label: "Trabajo", keywords: "sueldo oficina negocio", component: Briefcase },
  { id: "trending-up", label: "Inversión", keywords: "plazo fijo acciones", component: TrendingUp },
  { id: "shopping-cart", label: "Supermercado", keywords: "compras comida almacen", component: ShoppingCart },
  { id: "shopping-bag", label: "Compras", keywords: "ropa tienda shopping", component: ShoppingBag },
  { id: "utensils", label: "Comida", keywords: "restaurante cena almuerzo", component: Utensils },
  { id: "coffee", label: "Café", keywords: "merienda desayuno bar", component: Coffee },
  { id: "home", label: "Vivienda", keywords: "alquiler casa depto", component: Home },
  { id: "zap", label: "Servicios", keywords: "luz energia gas", component: Zap },
  { id: "wifi", label: "Internet", keywords: "fibra wifi cable", component: Wifi },
  { id: "smartphone", label: "Celular", keywords: "telefono linea plan", component: Smartphone },
  { id: "car", label: "Auto", keywords: "uber taxi remís cochera", component: Car },
  { id: "bus", label: "Transporte", keywords: "sube colectivo tren subte", component: Bus },
  { id: "fuel", label: "Combustible", keywords: "nafta estacion servicio", component: Fuel },
  { id: "plane", label: "Viaje", keywords: "vuelo vacaciones turismo", component: Plane },
  { id: "heart-pulse", label: "Salud", keywords: "medico farmacia obra social", component: HeartPulse },
  { id: "graduation-cap", label: "Educación", keywords: "curso facultad colegio", component: GraduationCap },
  { id: "dumbbell", label: "Gimnasio", keywords: "deporte fitness entreno", component: Dumbbell },
  { id: "gamepad-2", label: "Ocio", keywords: "juegos salida entretenimiento", component: Gamepad2 },
  { id: "gift", label: "Regalo", keywords: "cumpleaños detalle", component: Gift },
  { id: "music", label: "Música", keywords: "spotify recital suscripcion", component: Music },
  { id: "target", label: "Objetivo", keywords: "presupuesto meta limite", component: Target },
  { id: "tag", label: "Etiqueta", keywords: "categoria varios", component: Tag },
  { id: "repeat", label: "Suscripción", keywords: "recurrente mensual abono", component: Repeat },
  { id: "arrow-left-right", label: "Transferencia", keywords: "envio traspaso", component: ArrowLeftRight },
];

const iconMap = new Map<FinanceIconId, FinanceIconMeta>(
  financeIcons.map((item) => [item.id, item]),
);

export function getFinanceIcon(id: string | null | undefined): FinanceIconMeta | undefined {
  if (!id) return undefined;
  return iconMap.get(id as FinanceIconId);
}

export function isFinanceIconId(value: string): value is FinanceIconId {
  return iconMap.has(value as FinanceIconId);
}
