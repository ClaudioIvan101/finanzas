"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  ChevronRight,
  CreditCard,
  Landmark,
  Menu,
  PiggyBank,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { ThemePicker } from "@/components/theme-picker";

const tabs = [
  "Resumen mensual",
  "Cuentas y saldos",
  "Movimientos",
  "Presupuestos y categorías",
  "Metas de ahorro",
];

const titles = [
  "Resumen · Octubre 2026",
  "Cuentas y saldos en ARS",
  "Libro de movimientos",
  "Presupuestos y categorías",
  "Metas de ahorro manuales",
];

const durations = [7000, 9000, 7500, 8000, 8500];

const navLinks = [
  { label: "Funciones", href: "#funciones" },
  { label: "Cómo funciona", href: "#como-funciona" },
  { label: "Seguridad", href: "#seguridad" },
];

const conversations = [
  [
    [
      "¿Cuánto me queda disponible este mes?",
      "Tenés $ 418.300 libres después de descontar gastos registrados y reservas de metas.",
    ],
    [
      "Comparame octubre contra septiembre.",
      "Tus ingresos subieron +8,4% y tus gastos bajaron $ 62.500 gracias a menos delivery.",
    ],
  ],
  [
    [
      "Pasé $ 120.000 del Banco a la Billetera.",
      "Listo: registrado como transferencia interna. No suma como gasto ni infla tus ingresos.",
    ],
    [
      "¿Cuál es mi saldo total entre cuentas?",
      "Entre Banco, Billetera y Efectivo sumás $ 1.240.000 exactos al centavo.",
    ],
    [
      "¿Hay algún saldo desfasado?",
      "No. Todas las cuentas concilian con centavos enteros en ARS.",
    ],
  ],
  [
    [
      "Cargué un gasto de $ 82.700 en Supermercado.",
      "Anotado en Efectivo · Supermercado. Tu presupuesto mensual de esa categoría queda en 74%.",
    ],
    [
      "Filtrame solo los gastos fijos del mes.",
      "Mostrando Alquiler, Internet y Expensas: total $ 468.500 en 3 movimientos.",
    ],
    [
      "¿Cuánto sumaron las transferencias internas?",
      "$ 215.000 movidos entre tus propias cuentas, excluidos del cálculo de gastos.",
    ],
  ],
  [
    [
      "Armame un tope de $ 180.000 para Salidas.",
      "Creado. Te aviso visualmente al llegar al 75% y al superar el 100%.",
    ],
    [
      "¿Qué categoría viene más cerca del límite?",
      "Supermercado está en 86% ($ 159.000 de $ 185.000) faltando 9 días para cerrar el mes.",
    ],
    [
      "Creá una categoría Mascotas con ícono propio.",
      "Lista para usar en nuevos movimientos y presupuestos mensuales.",
    ],
  ],
  [
    [
      "Aparté $ 85.000 para el Fondo de emergencia.",
      "Avanzaste al 68%: llevás $ 680.000 sobre tu objetivo de $ 1.000.000.",
    ],
    [
      "¿Cuánto me falta para el viaje de enero?",
      "Te faltan $ 245.000. Con 2 aportes mensuales iguales llegás a tiempo.",
    ],
    [
      "Dejá el aporte registrado como reserva manual.",
      "Hecho. Tu dinero sigue en tu cuenta y el objetivo se actualiza sin sorpresas.",
    ],
  ],
];

function BrandMark({ size = 24 }) {
  return (
    <span className="mark" aria-hidden="true">
      <Image
        src="/logo.png"
        alt=""
        width={size}
        height={size}
        className="mark-img"
      />
    </span>
  );
}

function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    const onPointerDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return (
    <header className="site-header" ref={navRef}>
      <nav aria-label="Navegación principal">
        <a href="#inicio" className="brand-link" aria-label="Finanstly Inicio">
          <Image
            className="logo"
            src="/logo.png"
            alt="Logo de Finanstly"
            width={30}
            height={30}
            priority
          />
          <span className="brand-name">Finanstly</span>
        </a>

        <div className="nav-items">
          {navLinks.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </div>

        <div className="header-right">
          <div className="theme-slot">
            <ThemePicker />
          </div>

          <div className="accounts">
            <a href="/login" className="login-link">
              Ingresar
            </a>
            <a className="button primary small" href="/register">
              Crear cuenta
            </a>
          </div>

          <button
            type="button"
            className="mobile-menu"
            aria-label={drawerOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((v) => !v)}
          >
            {drawerOpen ? <X size={20} strokeWidth={2} /> : <Menu size={20} strokeWidth={2} />}
          </button>
        </div>
      </nav>

      {drawerOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Menú móvil">
          <div className="mobile-drawer-links">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
              >
                {item.label}
                <ChevronRight size={16} aria-hidden="true" />
              </a>
            ))}
          </div>
          <div className="mobile-drawer-actions">
            <a
              href="/login"
              className="button"
              onClick={() => setDrawerOpen(false)}
            >
              Ingresar
            </a>
            <a
              href="/register"
              className="button primary"
              onClick={() => setDrawerOpen(false)}
            >
              Crear cuenta
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

function Pixels() {
  const ref = useRef(null);

  useEffect(() => {
    const c = ref.current;
    if (!c || !c.parentElement) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = c.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let last = 0;
    let w = 0;
    let h = 0;
    let alphas = [];

    const resize = () => {
      if (!c.parentElement) return;
      w = c.width = Math.max(1, c.parentElement.clientWidth);
      h = c.height = Math.max(1, c.parentElement.clientHeight || 844);
      const cols = Math.ceil(w / 6);
      const rows = Math.ceil(h / 6);
      alphas = Array.from({ length: cols * rows }, () => Math.random() * 0.55);
    };

    resize();
    const obs =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    if (obs) obs.observe(c.parentElement);

    const draw = (t) => {
      if (!document.hidden && t - last > 55) {
        const dt = Math.min((t - last) / 1000, 1);
        last = t;
        ctx.clearRect(0, 0, w, h);
        const rows = Math.ceil(h / 6);
        for (let i = 0; i < alphas.length; i++) {
          if (Math.random() < 0.14 * dt) {
            alphas[i] = Math.random() * 0.55;
          }
          ctx.fillStyle = `rgba(168,235,216,${alphas[i]})`;
          ctx.fillRect(Math.floor(i / rows) * 6, (i % rows) * 6, 2, 2);
        }
      }
      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      if (obs) obs.disconnect();
    };
  }, []);

  return (
    <div className="pixels" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}

function Agent({ tab, time }) {
  const stage =
    tab === 0
      ? 0
      : tab === 1
        ? Math.min(2, Math.floor(time / 2900))
        : tab === 2
          ? Math.min(2, Math.floor(time / 2400))
          : tab === 3
            ? Math.min(2, Math.floor(time / 2600))
            : Math.min(2, Math.floor(time / 2800));

  const items =
    tab === 0
      ? conversations[0].slice(0, time > 3600 ? 2 : 1)
      : [conversations[tab][stage]];

  return (
    <div className="agent">
      <div className="agent-head">
        Resumen guiado
        <span>
          <i />
          ARS exacto
        </span>
      </div>
      <div className="conversation">
        {items.map((m, i) => (
          <div key={m[0]} className="exchange">
            <div className="prompt">{m[0]}</div>
            <div className={"reply " + (time > 500 || i > 0 ? "shown" : "")}>
              <span className="check" aria-hidden="true">
                <Check size={13} strokeWidth={2.5} />
              </span>
              <span>{m[1]}</span>
            </div>
            {tab === 0 && i === 0 && (
              <div className="checklist">
                {[
                  "Ingresos del mes conciliados",
                  "Transferencias internas excluidas",
                  "Presupuestos actualizados",
                ].map((label, j) => (
                  <div
                    key={label}
                    className={time > 900 + j * 650 ? "done" : ""}
                  >
                    <i>
                      <Check size={9} strokeWidth={3} />
                    </i>
                    {label}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="composer">
        <span>Consultá tus saldos y categorías…</span>
        <span className="composer-btn" aria-hidden="true">
          <ArrowRight size={13} />
        </span>
      </div>
    </div>
  );
}

function BalanceChart() {
  return (
    <svg
      className="chart"
      viewBox="0 0 320 130"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g stroke="var(--border)" strokeWidth="1">
        {[18, 60, 102].map((y) => (
          <path key={y} d={`M32 ${y}H314`} />
        ))}
      </g>
      <g fontSize="8" fill="var(--muted-foreground)">
        <text x="0" y="21">
          $ 1,4M
        </text>
        <text x="0" y="63">
          $ 700K
        </text>
        <text x="0" y="105">
          $ 0
        </text>
        <text x="34" y="122">
          Jul
        </text>
        <text x="115" y="122">
          Ago
        </text>
        <text x="196" y="122">
          Sep
        </text>
        <text x="278" y="122">
          Oct
        </text>
      </g>
      <path
        d="M34 78 L98 66 L160 58 L224 44 L288 26 V102 H34Z"
        fill="rgba(7, 133, 104, 0.12)"
      />
      <path
        className="draw-line"
        d="M34 78 L98 66 L160 58 L224 44 L288 26"
        fill="none"
        stroke="#078568"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="288" cy="26" r="4" fill="#3cc9a5" stroke="#ffffff" strokeWidth="1.5" />
    </svg>
  );
}

function ResumenPanel({ time }) {
  const cats = [
    { name: "Alquiler y hogar", pct: 48, amount: "$ 390.000", color: "#054a3a" },
    { name: "Supermercado", pct: 20, amount: "$ 159.000", color: "#078568" },
    { name: "Salidas y café", pct: 10, amount: "$ 82.700", color: "#18a883" },
    { name: "Servicios y otros", pct: 22, amount: "$ 190.000", color: "#3cc9a5" },
  ];
  return (
    <div className="dash-grid">
      <div className="metric-card span-2">
        <div className="kpi-row">
          <div>
            <h4>Saldo consolidado</h4>
            <div className="metric-number tabular">$ 1.240.000</div>
            <small className="sub-note">
              3 cuentas activas · centavos enteros
            </small>
          </div>
          <div className="kpi-pills">
            <span className="pill-good">
              <TrendingUp size={12} /> +8,4% vs sep
            </span>
          </div>
        </div>
        <BalanceChart />
      </div>

      <div className={"metric-card " + (time > 1800 && time < 4200 ? "focused" : "")}>
        <h4>Ingresos de octubre</h4>
        <div className="metric-number tabular">$ 1.240.000</div>
        <small className="sub-note">Sueldo + honorarios freelance</small>
        <div className="mini-bars">
          <div className="mini-bar">
            <span>Ingresos</span>
            <strong className="tabular">$ 1.240.000</strong>
            <div className="track">
              <i style={{ width: "100%", background: "#078568" }} />
            </div>
          </div>
          <div className="mini-bar">
            <span>Gastos</span>
            <strong className="tabular">$ 821.700</strong>
            <div className="track">
              <i style={{ width: "66%", background: "#3cc9a5" }} />
            </div>
          </div>
        </div>
      </div>

      <div className={"metric-card " + (time > 4200 ? "focused" : "")}>
        <h4>Distribución de gastos</h4>
        <div className="cat-list">
          {cats.map((c) => (
            <div className="cat-row" key={c.name}>
              <span className="cat-name">
                <i style={{ background: c.color }} />
                {c.name}
              </span>
              <span className="cat-amount tabular">{c.amount}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CuentasPanel() {
  const accounts = [
    {
      name: "Banco principal",
      type: "Caja de ahorro en ARS",
      balance: "$ 785.400",
      icon: Landmark,
      badge: "Activa",
    },
    {
      name: "Billetera virtual",
      type: "Cuenta remunerada diaria",
      balance: "$ 362.100",
      icon: Smartphone,
      badge: "Activa",
    },
    {
      name: "Efectivo",
      type: "Billetera física",
      balance: "$ 92.500",
      icon: Wallet,
      badge: "Activa",
    },
    {
      name: "Tarjeta crédito",
      type: "Cierre 28 · Vence 09",
      balance: "$ 184.200",
      icon: CreditCard,
      badge: "Resumen",
    },
  ];
  return (
    <div className="accounts-scene">
      <div className="accounts-cards">
        {accounts.map((acc) => {
          const Icon = acc.icon;
          return (
            <div className="acc-card" key={acc.name}>
              <div className="acc-top">
                <span className="acc-icon">
                  <Icon size={16} />
                </span>
                <span className="acc-badge">{acc.badge}</span>
              </div>
              <h4>{acc.name}</h4>
              <p>{acc.type}</p>
              <strong className="tabular">{acc.balance}</strong>
            </div>
          );
        })}
      </div>

      <div className="transfer-banner">
        <div className="transfer-icon">
          <ArrowLeftRight size={18} />
        </div>
        <div>
          <strong>Transferencia interna neutra</strong>
          <p>
            Banco principal → Billetera virtual ·{" "}
            <span className="tabular">$ 120.000</span>. Se actualiza el saldo en
            ambas cuentas sin inflar tus gastos del mes.
          </p>
        </div>
        <span className="transfer-tag">0% distorsión</span>
      </div>
    </div>
  );
}

function MovimientosPanel() {
  const rows = [
    {
      title: "Sueldo mensual",
      cat: "Ingresos",
      acc: "Banco principal",
      date: "02 oct",
      amount: "+ $ 1.050.000",
      kind: "in",
    },
    {
      title: "Alquiler departamento",
      cat: "Hogar",
      acc: "Banco principal",
      date: "05 oct",
      amount: "− $ 390.000",
      kind: "out",
    },
    {
      title: "A Billetera virtual",
      cat: "Transferencia interna",
      acc: "Banco → Billetera",
      date: "08 oct",
      amount: "$ 120.000",
      kind: "tr",
    },
    {
      title: "Supermercado Coto",
      cat: "Supermercado",
      acc: "Tarjeta crédito",
      date: "14 oct",
      amount: "− $ 82.700",
      kind: "out",
    },
    {
      title: "Diseño web freelance",
      cat: "Honorarios",
      acc: "Billetera virtual",
      date: "19 oct",
      amount: "+ $ 190.000",
      kind: "in",
    },
  ];
  return (
    <div className="ledger-scene">
      <div className="ledger-head">
        <span>Concepto</span>
        <span>Cuenta</span>
        <span>Fecha</span>
        <span className="right">Monto ARS</span>
      </div>
      {rows.map((row) => (
        <div className="ledger-row" key={row.title}>
          <div className="ledger-title">
            <strong>{row.title}</strong>
            <small>{row.cat}</small>
          </div>
          <span className="ledger-acc">{row.acc}</span>
          <span className="ledger-date">{row.date}</span>
          <span className={`ledger-amt tabular ${row.kind}`}>{row.amount}</span>
        </div>
      ))}
      <div className="ledger-foot">
        <span>
          <ShieldCheck size={13} /> Cada monto se almacena en centavos enteros
        </span>
        <span className="tabular">Resultado neto: + $ 418.300</span>
      </div>
    </div>
  );
}

function PresupuestosPanel() {
  const budgets = [
    { name: "Supermercado", spent: "$ 159.000", limit: "$ 185.000", pct: 86 },
    { name: "Salidas y café", spent: "$ 82.700", limit: "$ 120.000", pct: 69 },
    { name: "Transporte", spent: "$ 48.000", limit: "$ 80.000", pct: 60 },
    { name: "Servicios", spent: "$ 78.500", limit: "$ 95.000", pct: 83 },
  ];
  const tags = [
    "Hogar",
    "Supermercado",
    "Salidas",
    "Salud",
    "Transporte",
    "Suscripciones",
    "Mascotas",
    "Educación",
  ];
  return (
    <div className="budgets-scene">
      <div className="budget-list">
        {budgets.map((b) => (
          <div className="budget-item" key={b.name}>
            <div className="budget-top">
              <strong>{b.name}</strong>
              <span className="tabular">
                {b.spent} <small>/ {b.limit}</small>
              </span>
            </div>
            <div className="budget-bar">
              <i
                style={{
                  width: `${b.pct}%`,
                  background: b.pct >= 85 ? "#054a3a" : "#078568",
                }}
              />
            </div>
            <small className="budget-pct tabular">{b.pct}% del tope mensual</small>
          </div>
        ))}
      </div>
      <div className="custom-tags">
        <div className="tags-head">
          <Tag size={14} /> Categorías personalizables
        </div>
        <div className="tags-grid">
          {tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function MetasPanel() {
  const goals = [
    {
      name: "Fondo de emergencia",
      current: "$ 680.000",
      target: "$ 1.000.000",
      pct: 68,
      eta: "Aporte sugerido: $ 80.000/mes",
    },
    {
      name: "Vacaciones enero",
      current: "$ 355.000",
      target: "$ 600.000",
      pct: 59,
      eta: "Faltan $ 245.000 para completar",
    },
    {
      name: "Renovar notebook",
      current: "$ 420.000",
      target: "$ 900.000",
      pct: 47,
      eta: "Seguimiento manual sin vinculación",
    },
  ];
  return (
    <div className="goals-scene">
      {goals.map((g) => (
        <div className="goal-card" key={g.name}>
          <div className="goal-top">
            <span className="goal-icon">
              <PiggyBank size={16} />
            </span>
            <div>
              <h4>{g.name}</h4>
              <small>{g.eta}</small>
            </div>
            <span className="goal-pct tabular">{g.pct}%</span>
          </div>
          <div className="goal-track">
            <i style={{ width: `${g.pct}%` }} />
          </div>
          <div className="goal-amounts tabular">
            <strong>{g.current}</strong>
            <span>de {g.target}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Showcase() {
  const [tab, setTab] = useState(0);
  const [manual, setManual] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const swipe = useRef(null);

  useEffect(() => {
    const stepMs = 100;
    const timer = setInterval(() => {
      setElapsed((prev) => prev + stepMs);
    }, stepMs);
    return () => clearInterval(timer);
  }, [tab]);

  useEffect(() => {
    if (manual) return;
    const timer = setTimeout(() => {
      setElapsed(0);
      setTab((t) => (t + 1) % 5);
    }, durations[tab]);
    return () => clearTimeout(timer);
  }, [tab, manual]);

  const select = (index) => {
    setManual(true);
    setElapsed(0);
    setTab(index);
  };

  return (
    <div className="showcase" style={{ "--duration": `${durations[tab]}ms` }}>
      <div className="tablist" role="tablist" aria-label="Vistas de Finanstly">
        {tabs.map((name, i) => (
          <button
            type="button"
            key={name}
            role="tab"
            aria-selected={tab === i}
            className={tab === i ? "active" : ""}
            onClick={() => select(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") select((tab + 1) % 5);
              if (e.key === "ArrowLeft") select((tab + 4) % 5);
            }}
          >
            {name}
            {tab === i && (
              <i
                key={manual ? `manual-${i}` : `auto-${i}`}
                className={manual ? "full" : "progress"}
              />
            )}
          </button>
        ))}
      </div>

      <div
        className="panel"
        role="tabpanel"
        onPointerDown={(e) => {
          if (e.pointerType === "touch") {
            swipe.current = { x: e.clientX, y: e.clientY };
          }
        }}
        onPointerUp={(e) => {
          const p = swipe.current;
          if (
            p &&
            Math.abs(e.clientX - p.x) > 40 &&
            Math.abs(e.clientX - p.x) > Math.abs(e.clientY - p.y) * 2
          ) {
            select((tab + (e.clientX < p.x ? 1 : 4)) % 5);
          }
          swipe.current = null;
        }}
      >
        <div className="windows" key={tab}>
          <Agent tab={tab} time={elapsed} />
          <div className={`dashboard dashboard-${tab}`}>
            <div className="dashboard-head">
              <BrandMark size={16} />
              <span className="muted">Finanstly /</span>
              <strong>{titles[tab]}</strong>
              <span className="live">
                <i aria-hidden="true" />
                ARS exacto
              </span>
            </div>
            {tab === 0 ? (
              <ResumenPanel time={elapsed} />
            ) : tab === 1 ? (
              <CuentasPanel />
            ) : tab === 2 ? (
              <MovimientosPanel />
            ) : tab === 3 ? (
              <PresupuestosPanel />
            ) : (
              <MetasPanel />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="revenueos-for-subscription-root" id="inicio">
      <Header />
      <main id="revenue-hero">
        <div className="hero-copy">
          <a className="announcement" href="/register">
            <span>Nuevo</span>
            Categorías personalizables
            <ChevronRight size={14} aria-hidden="true" />
          </a>

          <div className="intro">
            <h1>
              Tu dinero claro,
              <br />
              <span className="gradient">mes a mes</span>
              <span className="hero-icon">
                <span className="mark" aria-hidden="true">
                  <Image src="/logo.png" alt="" width={34} height={34} />
                </span>
              </span>
              <span className="apps">en ARS</span>
            </h1>

            <div className="intro-right">
              <p>
                Organizá cuentas, movimientos, presupuestos mensuales y metas de
                ahorro en un solo lugar. Simple, rápido y sin planillas.
              </p>
              <div className="hero-actions">
                <a className="button primary" href="/register">
                  Empezar gratis
                </a>
                <a className="button" href="#como-funciona">
                  Ver cómo funciona
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-band">
          <div className="aurora" />
          <Pixels />
          <div className="notch">
            <svg viewBox="0 0 63.436 49.48" aria-hidden="true">
              <path d="M0 0C10.626 0 20.459 5.621 25.851 14.777L37.585 34.703C42.977 43.859 52.81 49.48 63.436 49.48V0Z" />
            </svg>
            <p>
              <span aria-hidden="true">
                <Sparkles size={15} />
              </span>
              Pensado para finanzas personales en ARS
            </p>
            <svg viewBox="0 0 64.584 49.48" aria-hidden="true">
              <path d="M0 49.48C10.202 49.48 19.704 44.296 25.226 35.717L39.358 13.763C44.88 5.184 54.382 0 64.584 0H0Z" />
            </svg>
          </div>
          <div className="art">
            <Showcase />
          </div>
          <div className="hero-fade" />
        </div>
      </main>
    </div>
  );
}
