"use client";

import {
  ArrowLeftRight,
  Lock,
  PieChart,
  PiggyBank,
  ShieldCheck,
  Tags,
  Wallet,
} from "lucide-react";

const pillars = [
  {
    name: "Cuentas en ARS",
    detail: "Banco, efectivo y billeteras",
    icon: Wallet,
  },
  {
    name: "Transferencias exactas",
    detail: "No inflan tus gastos del mes",
    icon: ArrowLeftRight,
  },
  {
    name: "Presupuestos mensuales",
    detail: "Topes claros por categoría",
    icon: PieChart,
  },
  {
    name: "Categorías con íconos",
    detail: "Armá tus propias etiquetas",
    icon: Tags,
  },
  {
    name: "Metas manuales",
    detail: "Ahorro simple y a tu ritmo",
    icon: PiggyBank,
  },
  {
    name: "100% privado",
    detail: "Sin claves bancarias",
    icon: Lock,
  },
];

export default function App() {
  return (
    <div className="trusted-by-app-publishers-root" id="funciones">
      <section className="trusted" aria-labelledby="trusted-heading">
        <div className="trusted-inner">
          <div className="intro">
            <h2 id="trusted-heading">
              Todo lo que necesitás <span>para ordenar tu plata</span>
            </h2>
            <div className="reviews">
              <span className="shield-icon" aria-hidden="true">
                <ShieldCheck size={18} strokeWidth={2} />
              </span>
              <span>Centavos enteros · formato argentino</span>
            </div>
          </div>

          <div className="pillars" role="list" aria-label="Pilares de Finanstly">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <div className="pillar" role="listitem" key={item.name}>
                  <span className="pillar-icon" aria-hidden="true">
                    <Icon size={18} strokeWidth={2} />
                  </span>
                  <div className="pillar-copy">
                    <strong>{item.name}</strong>
                    <span>{item.detail}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
