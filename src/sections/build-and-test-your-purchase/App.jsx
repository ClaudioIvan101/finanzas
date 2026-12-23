"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  ArrowUpRight,
  Car,
  Check,
  Home,
  Repeat,
  Utensils,
  Zap,
  Sparkles,
  Bell,
  Wallet,
} from "lucide-react";

const routes = {
  journey: "/presupuestos",
  ab: "/presupuestos",
  target: "/categorias",
  price: "/presupuestos",
  ai: "/register",
};

function Arrow() {
  return (
    <span className="corner" aria-hidden="true">
      <ArrowUpRight size={15} strokeWidth={1.75} />
    </span>
  );
}

function Card({ type, title, description, children }) {
  return (
    <a
      className={"card " + type}
      href={routes[type]}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
    >
      <div className="surface">
        <div className="art" aria-hidden="true">
          {children}
        </div>
      </div>
      <div className="caption">
        <p>{title}</p>
        <p>{description}</p>
      </div>
      <Arrow />
    </a>
  );
}

function Pixels() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let timer;
    let values = [];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = () => {
      const w = c.clientWidth;
      const h = c.clientHeight;
      if (w === 0 || h === 0) return;
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
        values = [];
      }
      ctx.clearRect(0, 0, w, h);
      for (let x = 0, i = 0; x < w; x += 6) {
        for (let y = 0; y < h; y += 6, i++) {
          if (values[i] === undefined || (!reduced && Math.random() < 0.015)) {
            values[i] = Math.random() * 0.32;
          }
          ctx.fillStyle = `rgba(168,235,216,${values[i]})`;
          ctx.fillRect(x, y, 1.8, 1.8);
        }
      }
      if (!reduced) {
        timer = setTimeout(draw, 80);
      }
    };
    draw();
    return () => clearTimeout(timer);
  }, []);
  return <canvas ref={ref} className="pixels" />;
}

function Phone({ variant }) {
  return (
    <div className={"phone " + variant}>
      <div className="screen">
        {variant === "overview" ? (
          <div className="mini-body light">
            <span className="mini-kicker">Resumen</span>
            <h3>Tu mes en ARS</h3>
            <div className="mini-metric">
              <small>Disponible</small>
              <strong>$412.500</strong>
            </div>
            <div className="mini-plan selected">
              <i />
              <span>
                Comida
                <small>$148.000 / $180.000</small>
              </span>
            </div>
            <div className="mini-plan">
              <i />
              <span>
                Servicios
                <small>$74.200 / $90.000</small>
              </span>
            </div>
            <div className="mini-btn emerald">Ver límites</div>
          </div>
        ) : variant === "categories" ? (
          <div className="mini-body light quiz-content">
            <div className="progress">
              <span />
              <small>5 activas</small>
            </div>
            <h3>
              Elegí una
              <br />
              categoría
            </h3>
            <p>Con ícono y tope propio.</p>
            <div className="answers">
              {[
                { label: "Comida", Icon: Utensils, selected: true },
                { label: "Transporte", Icon: Car },
                { label: "Servicios", Icon: Zap },
                { label: "Vivienda", Icon: Home },
              ].map(({ label, Icon, selected }) => (
                <div className={"answer " + (selected ? "selected" : "")} key={label}>
                  <i>
                    <Icon size={9} strokeWidth={2} />
                  </i>
                  <span>{label}</span>
                  {selected && <b>✓</b>}
                </div>
              ))}
            </div>
            <div className="mini-btn dark">Guardar categoría</div>
          </div>
        ) : (
          <div className="mini-body dark-screen">
            <small className="mini-pill-tag">Alerta activa</small>
            <h3>
              Tope mensual
              <br />
              bajo control.
            </h3>
            {[
              { icon: Utensils, title: "Comida · 82%", desc: "Quedan $32.000" },
              { icon: Car, title: "Transporte · 54%", desc: "Ritmo saludable" },
              { icon: AlertTriangle, title: "Suscripciones · 112%", desc: "Excedido en $8.400", warn: true },
            ].map(({ icon: Icon, title, desc, warn }) => (
              <div className={"trial-step" + (warn ? " warn" : "")} key={title}>
                <i>
                  <Icon size={9} strokeWidth={2} />
                </i>
                <span>
                  {title}
                  <small>{desc}</small>
                </span>
              </div>
            ))}
            <div className="mini-btn white">Ajustar presupuesto</div>
            <footer>Sin sorpresas a fin de mes</footer>
          </div>
        )}
        <span className="island" />
        <span className="home-bar" />
      </div>
    </div>
  );
}

function Journey() {
  return (
    <>
      <div className="gradient base" />
      <div className="gradient glint one" />
      <div className="gradient glint two" />
      <div className="dot-glow">
        <Pixels />
      </div>
      <div className="journey-scene">
        <Phone variant="overview" />
        <Phone variant="categories" />
        <Phone variant="alerts" />
        <svg className="wire wire1" viewBox="0 0 77 31" fill="none">
          <path d="M2 22C26 22 46 8 75 8" stroke="#5ee0bd" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.7" />
        </svg>
        <svg className="wire wire2" viewBox="0 0 79 32" fill="none">
          <path d="M2 10C28 10 50 22 77 22" stroke="#a8ebd8" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.7" />
        </svg>
      </div>
    </>
  );
}

function BudgetChart() {
  return (
    <>
      <div className="ab-panel">
        <b>Gasto real vs. tope mensual</b>
        <div className="chart">
          <svg viewBox="0 0 268 72" fill="none" className="budget-svg">
            <line x1="0" y1="22" x2="268" y2="22" stroke="#c93636" strokeDasharray="4 4" strokeWidth="1.2" opacity="0.65" />
            <path d="M0 64 C40 58, 70 46, 112 41 C150 37, 190 28, 224 18 L268 12 L268 72 L0 72 Z" fill="rgba(7,133,104,0.1)" />
            <path d="M0 64 C40 58, 70 46, 112 41 C150 37, 190 28, 224 18 L268 12" stroke="#078568" strokeWidth="2" strokeLinecap="round" />
            <circle cx="238" cy="16" r="4" fill="#c93636" />
          </svg>
          <span className="predicted">
            <AlertTriangle size={10} strokeWidth={2.2} /> Tope superado
          </span>
          <i className="chart-ping" />
        </div>
        <div className="ab-heading">
          <span>Categoría</span>
          <span>Estado</span>
        </div>
        <div className="ab-row">
          <span>
            <i className="ok">✓</i>Comida
          </span>
          <strong>82%</strong>
        </div>
        <div className="ab-row second">
          <span>
            <i className="warn">!</i>Suscripciones
          </span>
          <span className="over-text">+$18.400 excedido</span>
        </div>
      </div>
      <div className="ab-fade" />
    </>
  );
}

function CategoriesFlow() {
  return (
    <div className="target-scene">
      <div className="chips">
        <div>
          <span>Comida</span>
          <span>Transporte</span>
          <span>Vivienda</span>
        </div>
        <div>
          <span className="active">Suscripciones</span>
          <span>Servicios</span>
        </div>
      </div>
      <svg className="connect" viewBox="0 0 332 215">
        <path d="M104 86C104 100 166 93 166 108M166 140V168" />
        <circle r="2.2" fill="#078568">
          <animateMotion
            dur="5.4s"
            repeatCount="indefinite"
            path="M104 86C104 100 166 93 166 108"
            keyTimes="0;0.15;1"
            keyPoints="0;1;1"
            calcMode="linear"
          />
          <animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.03;.15;1" dur="5.4s" repeatCount="indefinite" />
        </circle>
        <circle r="2.2" fill="#078568">
          <animateMotion
            begin="1s"
            dur="5.4s"
            repeatCount="indefinite"
            path="M166 140V168"
            keyTimes="0;.15;1"
            keyPoints="0;1;1"
            calcMode="linear"
          />
          <animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.03;.15;1" dur="5.4s" begin="1s" repeatCount="indefinite" />
        </circle>
      </svg>
      <span className="match">
        <Repeat size={11} strokeWidth={2} /> Clasificada
      </span>
      <div className="gym">
        <span className="gym-icon">
          <Repeat size={14} strokeWidth={2} />
        </span>
        <span>
          <b>Streaming y apps</b>
          <small>
            <i /> $24.900 · Mensual
          </small>
        </span>
      </div>
    </div>
  );
}

const budgetRows = [
  { name: "Vivienda", limit: "$380.000", status: "En orden", Icon: Home, warn: false },
  { name: "Comida", limit: "$180.000", status: "En orden", Icon: Utensils, warn: false },
  { name: "Transporte", limit: "$85.000", status: "En orden", Icon: Car, warn: false },
  { name: "Servicios", limit: "$90.000", status: "Al 92%", Icon: Zap, warn: false },
  { name: "Suscripciones", limit: "$35.000", status: "Excedido", Icon: Repeat, warn: true },
];

function BudgetTable() {
  return (
    <>
      <div className="pricing-panel">
        <div className="pricing-title">
          <b>Límites del mes</b>
          <span>
            <i /> ARS
          </span>
        </div>
        <div className="price-head">
          <span>Categoría</span>
          <span>Tope</span>
          <span>Estado</span>
        </div>
        {budgetRows.map(({ name, limit, status, Icon, warn }) => (
          <div className="price-row" key={name}>
            <span>
              <span className="cat-badge">
                <Icon size={11} strokeWidth={2} />
              </span>
              {name}
            </span>
            <span className="num">{limit}</span>
            <span className={warn ? "row-warn" : "row-ok"}>
              {warn ? <AlertTriangle size={11} strokeWidth={2.2} /> : <Check size={11} strokeWidth={2.4} />}
              {status}
            </span>
          </div>
        ))}
      </div>
      <div className="price-fade" />
    </>
  );
}

function AlertsOrb() {
  return (
    <div className="ai-scene">
      <div className="rings">
        <i />
        <i />
        <i />
      </div>
      <div className="ai-pill">
        Control mensual
        <span />
      </div>
      <span className="orb chart-orb">
        <Wallet size={14} strokeWidth={2} />
      </span>
      <span className="orb clock-orb">
        <Sparkles size={14} strokeWidth={2} />
      </span>
      <div className="notice audit">
        <i>
          <Bell size={11} strokeWidth={2.2} />
        </i>
        <span>
          <b>Servicios al 92%</b>
          <small>Quedan $7.200 del tope</small>
        </span>
      </div>
      <div className="notice live">
        <i className="warn-i">
          <AlertTriangle size={11} strokeWidth={2.2} />
        </i>
        <span>
          <b>Suscripciones excedido</b>
          <small>
            <em className="warn-dot" /> +$18.400 sobre el límite
          </small>
        </span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <section className="build-and-test-your-purchase-root" id="presupuestos-categorias">
      <div className="container">
        <header>
          <div>
            <p className="eyebrow">Presupuestos y categorías</p>
            <h2>Presupuestos mensuales y categorías a tu medida</h2>
          </div>
          <aside>
            <p>
              Definí topes en pesos por categoría, recibí alertas claras si te pasás y organizá cada gasto con íconos propios sin planillas complicadas.
            </p>
            <a href="/presupuestos">
              Explorar presupuestos <span className="inline-arrow">›</span>
            </a>
          </aside>
        </header>

        <div className="cards">
          <div className="top-row">
            <Card
              type="journey"
              title="Armá tu estructura mensual en minutos"
              description={
                <>
                  Combiná cuentas en ARS, categorías personalizadas y topes de gasto.
                  <br />
                  Todo sincronizado cada vez que registrás un movimiento.
                </>
              }
            >
              <Journey />
            </Card>
            <Card
              type="ab"
              title="Alertas claras antes de fin de mes"
              description="Cuando una categoría supera su límite, lo ves con ícono, texto y diferencia exacta en ARS."
            >
              <BudgetChart />
            </Card>
          </div>
          <div className="bottom-row">
            <Card
              type="target"
              title="Categorías que se adaptan a vos"
              description="Usá Comida, Transporte, Servicios, Vivienda o Suscripciones y agregá tus propias etiquetas con íconos."
            >
              <CategoriesFlow />
            </Card>
            <Card
              type="price"
              title="Topes en pesos, siempre visibles"
              description="Seguí cuánto llevás gastado en cada rubro y qué porcentaje te queda disponible."
            >
              <BudgetTable />
            </Card>
            <Card
              type="ai"
              title="Señales simples, sin ruido"
              description={
                <>
                  Diferenciamos al instante lo que está en orden
                  <br className="desktop" /> de lo que requiere ajuste, combinando
                  <br className="desktop" /> color, texto e íconos accesibles.
                </>
              }
            >
              <AlertsOrb />
            </Card>
          </div>
        </div>

        <div className="story">
          <div className="brand-badge">
            <Image src="/logo.png" alt="Logo de Finanstly" width={36} height={36} />
            <span>Finanstly</span>
          </div>
          <figure>
            <blockquote>
              “El orden financiero no es un recorte brusco. Es ver cada pequeño gasto a tiempo antes de que se acumule a fin de mes.”
            </blockquote>
            <figcaption>
              <span className="mono-avatar" aria-hidden="true">
                AR
              </span>
              <span>
                Enfoque Finanstly
                <small>Finanzas personales claras en ARS</small>
              </span>
            </figcaption>
          </figure>
          <div className="stat">
            <b>100%</b>
            <p>
              categorías y topes
              <br />
              editables cuando quieras
            </p>
            <a href="/register">
              Empezar gratis <span className="inline-arrow">›</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
