"use client";

import Image from "next/image";
import {
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  CreditCard,
  Landmark,
  ShieldCheck,
  Smartphone,
  Wallet,
} from "lucide-react";

function Ping() {
  return <i className="ping" aria-hidden="true" />;
}

function StateArt() {
  const icons = [Landmark, Smartphone, Wallet, CreditCard, ArrowLeftRight];
  const paths = [19.4, 68.1, 116.7, 165.3, 213.9].map(
    (x) => `M ${x} 0 C ${x} 22 116.7 10 116.7 32.4`
  );

  return (
    <div aria-hidden="true" className="art state-art">
      <div className="store-row">
        {icons.map((Icon, i) => (
          <div className="store" key={i}>
            <Icon size={16} strokeWidth={2} />
          </div>
        ))}
      </div>
      <svg className="beams state-beams" viewBox="0 0 233.34 32.4">
        {paths.map((d, i) => (
          <g key={i}>
            <path d={d} fill="none" stroke="rgba(168,235,216,0.28)" strokeWidth="1" />
            <rect x="-7" y="-0.8" width="14" height="1.6" rx="0.8" fill="#5ee0bd" opacity="0">
              <animateMotion
                dur="5s"
                begin={`${i * 0.4}s`}
                repeatCount="indefinite"
                path={d}
                rotate="auto"
                keyPoints="0;1;1"
                keyTimes="0;.4;1"
                calcMode="linear"
              />
              <animate
                attributeName="opacity"
                values="0;1;1;0;0"
                keyTimes="0;.06;.32;.4;1"
                dur="5s"
                begin={`${i * 0.4}s`}
                repeatCount="indefinite"
              />
            </rect>
          </g>
        ))}
      </svg>

      <div className="flow-pill validation">Transferencia interna</div>
      <div className="short-line first" />
      <div className="flow-pill subscription">Saldo conciliado en ARS</div>
      <div className="short-line second" />

      <div className="user-panel">
        <div className="user-top">
          <b className="avatar-letter">M</b>
          <div>
            <b>Libro consolidado</b>
            <span>4 cuentas activas</span>
          </div>
          <label>
            <em>
              <Ping />
            </em>
            Exacto
          </label>
        </div>
        <div className="user-bottom">
          <span>Centavos enteros</span>
          <span>
            Gasto inflado: <b className="tabular">$ 0</b>
          </span>
        </div>
      </div>
    </div>
  );
}

function EventsArt() {
  const rows = [
    ["Banco → Billetera", "$ 120.000", "Interna", "#078568"],
    ["Supermercado", "− $ 82.700", "Tarjeta", "#054a3a"],
    ["Sueldo mensual", "+ $ 1.050.000", "Banco", "#18a883"],
    ["Efectivo → Banco", "$ 45.000", "Interna", "#3cc9a5"],
    ["Servicios hogar", "− $ 78.500", "Billetera", "#054a3a"],
  ];

  return (
    <div aria-hidden="true" className="art events-art">
      <div className="event-window">
        <div className="events-title">
          Movimientos
          <span>
            <em>
              <Ping />
            </em>
            En ARS
          </span>
        </div>
        <div className="event-labels">
          <span>Concepto</span>
          <span>Monto</span>
          <span>Cuenta</span>
        </div>
        {rows.map((r) => (
          <div className="event-row" key={r[0]}>
            <span>
              <i style={{ background: r[3] }} />
              {r[0]}
            </span>
            <span className="tabular">{r[1]}</span>
            <span>{r[2]}</span>
          </div>
        ))}
      </div>
      <div className="art-fade" />
    </div>
  );
}

function TrendArt() {
  return (
    <div aria-hidden="true" className="art refund-art">
      <div className="graph">
        <div className="graph-inner">
          <svg viewBox="0 0 302 180" className="trend-svg">
            {[28, 72, 116, 160].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="302"
                y2={y}
                stroke="var(--border)"
                strokeDasharray="3 4"
              />
            ))}
            <path
              d="M0 132 C45 124, 72 94, 120 96 C168 98, 200 58, 248 48 C275 42, 290 36, 302 32 L302 180 L0 180 Z"
              fill="rgba(7, 133, 104, 0.14)"
            />
            <path
              d="M0 132 C45 124, 72 94, 120 96 C168 98, 200 58, 248 48 C275 42, 290 36, 302 32"
              fill="none"
              stroke="#078568"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1="168"
              y1="14"
              x2="168"
              y2="166"
              stroke="#3cc9a5"
              strokeDasharray="3 3"
            />
          </svg>
          <div className="refund-badge">Sin doble conteo</div>
          <div className="graph-dot">
            <Ping />
          </div>
        </div>
      </div>
      <div className="art-fade" />
    </div>
  );
}

function AccountsHubArt() {
  const accounts = [
    { name: "Efectivo", icon: Wallet },
    { name: "Banco principal", icon: Landmark },
    { name: "Billeteras", icon: Smartphone },
    { name: "Tarjetas", icon: CreditCard },
  ];
  return (
    <div aria-hidden="true" className="art sdk-art">
      <div className="sdk-window">
        <div className="sdk-title">
          <span className="hub-logo">
            <Image src="/logo.png" alt="" width={18} height={18} />
          </span>
          Un solo libro contable
        </div>
        <div className="languages">
          {accounts.map(({ name, icon: Icon }) => (
            <span key={name}>
              <Icon size={11} />
              {name}
            </span>
          ))}
        </div>
        <div className="code">
          transferencia(<span>banco</span> → <span>billetera</span>, ARS)
        </div>
      </div>

      <svg className="beams sdk-beams" viewBox="0 0 82 160">
        {[16, 58, 100, 142].map((y, i) => (
          <g key={y}>
            <path
              d={`M 0 80 C 41 80 41 ${y} 82 ${y}`}
              fill="none"
              stroke="color-mix(in srgb, var(--primary) 35%, var(--border))"
              strokeWidth="1.2"
            />
            <circle r="3" fill="#078568">
              <animateMotion
                dur="3.6s"
                begin={`${i * 0.5}s`}
                repeatCount="indefinite"
                path={`M 0 80 C 41 80 41 ${y} 82 ${y}`}
              />
            </circle>
          </g>
        ))}
      </svg>

      <div className="sdk-stores">
        {accounts.map(({ name, icon: Icon }) => (
          <div className="store" key={name}>
            <Icon size={15} />
          </div>
        ))}
      </div>
    </div>
  );
}

function CardsArt() {
  return (
    <div aria-hidden="true" className="art winback-art">
      <div className="message-window">
        <div className="message-title">
          <b>Transferencia interna</b>
          <span>Neutra</span>
        </div>
        <div className="message-body">
          <div className="mini-form">
            <label>Origen</label>
            <div className="fake-field">Banco principal · ARS</div>
            <label>Destino</label>
            <div className="fake-field">Billetera virtual · ARS</div>
            <div className="next">
              Mover <ArrowLeftRight size={10} />
            </div>
          </div>

          <div className="receipt-card">
            <div className="receipt-head">
              <span className="receipt-ok">
                <Check size={12} strokeWidth={3} />
              </span>
              <strong>Registrado al centavo</strong>
            </div>
            <div className="receipt-row">
              <span>Monto movido</span>
              <strong className="tabular">$ 120.000</strong>
            </div>
            <div className="receipt-row">
              <span>Impacto en gastos</span>
              <strong className="tabular good">$ 0</strong>
            </div>
            <div className="receipt-row">
              <span>Impacto en ingresos</span>
              <strong className="tabular good">$ 0</strong>
            </div>
          </div>
        </div>
      </div>
      <div className="art-fade" />
    </div>
  );
}

const cards = [
  {
    title: "Conciliación automática de saldos",
    desc: "Cada ingreso, gasto o transferencia actualiza al instante tus cuentas en ARS con precisión de centavos enteros.",
    href: "/register",
    art: <StateArt />,
    dark: true,
  },
  {
    title: "Movimientos ordenados por cuenta",
    desc: "Filtrá en segundos por banco, efectivo, billetera virtual o tarjeta sin perder de vista el total del mes.",
    href: "/register",
    art: <EventsArt />,
  },
  {
    title: "Cero gastos duplicados",
    desc: "Al mover plata entre tus propias cuentas, tus métricas mensuales se mantienen limpias y reales.",
    href: "/register",
    art: <TrendArt />,
  },
  {
    title: "Efectivo, banco, billeteras y tarjetas en el mismo lugar",
    desc: "Cargá todas tus cuentas personales y mirá tu disponibilidad real consolidada sin abrir cuatro apps distintas.",
    href: "/register",
    art: <AccountsHubArt />,
    wide: true,
  },
  {
    title: "Transferencias internas que no distorsionan tu mes",
    desc: "Pagá la tarjeta o pasá saldo a tu billetera remunerada sabiendo que Finanstly descuenta el origen y suma el destino sin inflar tus gastos ni ingresos.",
    href: "/register",
    art: <CardsArt />,
    wide: true,
  },
];

function Card({ card }) {
  function handleMove(e) {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  }

  return (
    <a
      className={`card ${card.dark ? "dark " : ""}${card.wide ? "wide" : ""}`}
      href={card.href}
      onPointerMove={handleMove}
    >
      <div className="surface">
        <div className="ring" />
        {card.dark && <div className="dark-aurora" />}
      </div>
      {card.art}
      <span className="arrow" aria-hidden="true">
        <ArrowUpRight size={14} />
      </span>
      <div className="caption">
        <h3>{card.title}</h3>
        <p>{card.desc}</p>
      </div>
    </a>
  );
}

export default function App() {
  return (
    <div className="the-sdk-and-backend-that-root">
      <section id="infrastructure" aria-labelledby="infra-heading">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Cuentas y transferencias</p>
              <h2 id="infra-heading">
                Todas tus cuentas
                <br />
                en un solo libro
              </h2>
            </div>
            <p className="intro">
              Efectivo, banco principal, billeteras virtuales y tarjetas de
              crédito conviven con saldos exactos. Las transferencias internas
              mueven tu plata sin inflar gastos ni ingresos del mes.
            </p>
          </div>

          <div className="cards">
            {cards.map((card) => (
              <Card card={card} key={card.title} />
            ))}
          </div>

          <div className="summary-strip">
            <div className="strip-icon" aria-hidden="true">
              <ShieldCheck size={24} />
            </div>
            <div className="strip-copy">
              <strong>Diseñado para evitar errores de redondeo</strong>
              <p>
                Guardamos cada movimiento en centavos enteros de peso argentino
                para que tu saldo cierre igual hoy y dentro de un año.
              </p>
            </div>
            <div className="stat">
              <strong className="tabular">4 tipos</strong>
              <p>de cuentas en un solo lugar</p>
              <a href="/register">
                Crear mi cuenta <span aria-hidden="true">›</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
