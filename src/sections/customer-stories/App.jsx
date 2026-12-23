"use client";

import React, { useState, useSyncExternalStore } from "react";
import { Briefcase, Coffee, Home, Plane, ArrowRight } from "lucide-react";

const scenarios = [
  {
    id: "independientes",
    tag: "Ingresos variables",
    title: "Ingresos independientes en ARS",
    metric: "100%",
    note: "claridad sobre cobros, gastos y reserva mensual",
    quote:
      "“Cuando cobrás trabajos en distintos días del mes, separar tus transferencias internas de los ingresos reales te evita creer que gastaste de más o que te sobra plata.”",
    detail: "Escenario típico · Freelance y monotributistas",
    Icon: Briefcase,
    href: "/register",
    cta: "Empezar gratis",
  },
  {
    id: "hogar",
    tag: "Gastos fijos",
    title: "Organización del hogar",
    metric: "4 cuentas",
    note: "banco, billetera, efectivo y tarjeta ordenadas en un solo lugar",
    quote:
      "“Agrupá alquiler, expensas, servicios y supermercado en categorías claras con tope mensual. Sabés desde el día 1 cuánto está comprometido del mes.”",
    detail: "Escenario típico · Finanzas personales o del hogar",
    Icon: Home,
    href: "/presupuestos",
    cta: "Ver presupuestos",
  },
  {
    id: "viaje",
    tag: "Metas manuales",
    title: "Ahorro para un viaje o compra grande",
    metric: "Meta clara",
    note: "seguimiento de avance manual con cada aporte",
    quote:
      "“Definí un objetivo en pesos — como un viaje, una notebook o un fondo de emergencia — y registrá cada aporte manual para ver tu progreso sin depender de automatismos opacos.”",
    detail: "Escenario típico · Planificación por objetivos",
    Icon: Plane,
    href: "/metas",
    cta: "Explorar metas",
  },
  {
    id: "hormiga",
    tag: "Control diario",
    title: "Seguimiento de gastos hormiga",
    metric: "30 seg",
    note: "para cargar cafés, delivery o suscripciones del día",
    quote:
      "“Los consumos chicos pasan desapercibidos hasta que llega el resumen. Al categorizarlos al instante ves qué porcentaje del presupuesto se llevan cada semana.”",
    detail: "Escenario típico · Hábitos de gasto diario",
    Icon: Coffee,
    href: "/categorias",
    cta: "Ver categorías",
  },
];

function useIsMobile() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(max-width: 1023px)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(max-width: 1023px)").matches,
    () => false
  );
}

export default function App() {
  const [active, setActive] = useState(0);
  const mobile = useIsMobile();

  return (
    <section
      className="customer-stories-root"
      id="casos-de-uso"
      aria-labelledby="stories-heading"
    >
      <div className="container">
        <header>
          <div className="heading">
            <p className="eyebrow">Casos de uso reales</p>
            <h2 id="stories-heading">Cómo se usa Finanstly en el día a día</h2>
          </div>
          <a className="explore" href="/register">
            Crear cuenta gratis <ArrowRight size={15} strokeWidth={2} />
          </a>
        </header>

        <div className="stories-row">
          <div
            className="stories-grid"
            style={
              mobile
                ? undefined
                : {
                    gridTemplateColumns: scenarios
                      .map((_, i) => (i === active ? "3fr" : "0.9fr"))
                      .join(" "),
                  }
            }
          >
            {scenarios.map((s, i) => {
              const Icon = s.Icon;
              const open = mobile || active === i;
              return (
                <article
                  key={s.id}
                  className={"story-card" + (open ? " open" : "")}
                  onClick={() => !mobile && setActive(i)}
                >
                  <div className="cover" aria-hidden="true">
                    <div className="cover-bg" />
                    <Icon className="watermark" strokeWidth={1.1} />
                  </div>

                  <div className="card-top">
                    <span className="icon-chip" aria-hidden="true">
                      <Icon size={20} strokeWidth={2} />
                    </span>
                    <div className={"metric" + (open ? " show" : "")}>
                      <strong>{s.metric}</strong>
                      <span>{s.note}</span>
                    </div>
                  </div>

                  {!open && (
                    <button
                      type="button"
                      className="collapsed-trigger"
                      aria-label={`Ver caso: ${s.title}`}
                      aria-expanded="false"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActive(i);
                      }}
                    >
                      <span className="vertical-label">{s.title}</span>
                    </button>
                  )}

                  {open && (
                    <div className="card-body">
                      <span className="scenario-tag">{s.tag}</span>
                      <h3>{s.title}</h3>
                      <blockquote>{s.quote}</blockquote>
                      <div className="bottom-row">
                        <span className="detail">{s.detail}</span>
                        <a
                          className="read"
                          href={s.href}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {s.cta}
                        </a>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
