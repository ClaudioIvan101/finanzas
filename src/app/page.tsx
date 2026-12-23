import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "Finanstly — Tu dinero claro, mes a mes en ARS",
  description:
    "Organizá tus cuentas, movimientos, presupuestos mensuales, categorías personalizables y metas de ahorro en pesos argentinos. Simple, exacto y privado.",
};

export default function Home() {
  return <LandingPage />;
}
