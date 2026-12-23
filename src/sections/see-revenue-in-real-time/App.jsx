"use client";

import React, { useState, useEffect, useRef } from "react";
import { TrendingUp } from "lucide-react";

const palette = ["#078568", "#18a883", "#3cc9a5", "#054a3a", "#a8ebd8"];

const tabs = [
  ["Saldo diario en vivo", "Ingresos, gastos y balance neto en ARS actualizados al instante."],
  ["Distribución por categoría", "Compará cuánto destinás a vivienda, comida, servicios y transporte."],
  ["Del ingreso al ahorro", "Visualizá qué parte de tu mes va a gastos fijos, variables y metas."],
  ["Evolución mensual", "Revisá tus últimos meses para detectar hábitos y mejorar tu margen."],
];

function SparkChart({
  series = [[138, 126, 114, 96, 84, 68, 42]],
  fills = false,
  y = ["$1,5M", "$0"],
  x = ["1 May", "15 May", "31 May"],
  small = false,
  dashed = false,
  positions,
}) {
  return (
    <div className={"chart " + (small ? "compact" : "")}>
      <div className="yaxis">
        {y.map((v) => (
          <span key={v}>{v}</span>
        ))}
      </div>
      <div className="plot">
        <svg viewBox="0 0 600 180" preserveAspectRatio="none">
          {[0, 90, 180].map((v) => (
            <line key={v} x1="0" x2="600" y1={v} y2={v} stroke="var(--border)" strokeDasharray="3 5" />
          ))}
          {series.map((s, i) => {
            const pts = s
              .map((v, j) => `${positions ? positions[j] : (j * 600) / (s.length - 1)},${v}`)
              .join(" ");
            return (
              <g key={i}>
                {fills && (
                  <polygon
                    points={"0,180 " + pts + " 600,180"}
                    fill={i ? "rgba(60,201,165,0.14)" : "rgba(7,133,104,0.16)"}
                  />
                )}
                <polyline
                  points={pts}
                  fill="none"
                  stroke={palette[i]}
                  strokeWidth="2.4"
                  vectorEffect="non-scaling-stroke"
                  strokeDasharray={dashed ? "5 5" : undefined}
                />
              </g>
            );
          })}
        </svg>
        {x && (
          <div className="xaxis">
            {x.map((v) => (
              <span key={v}>{v}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Legend({ items = ["Ingresos", "Gastos"], values = ["$1.420.000", "$985.400"] }) {
  return (
    <div className="legend">
      {items.map((v, i) => (
        <span key={v}>
          <i style={{ background: i ? "#3cc9a5" : "#078568" }} />
          {v} <b>{values[i]}</b>
        </span>
      ))}
    </div>
  );
}

function MetricHead({ name, value, delta, previous }) {
  return (
    <div className="metric-head">
      <span>{name}</span>
      <strong>{value}</strong>
      {previous && <span className="previous">{previous}</span>}
      {delta && <b className="delta">{delta}</b>}
    </div>
  );
}

function Bars({ stack = false }) {
  return (
    <>
      <div className="bar-chart">
        <div className="ticks">
          <span>{stack ? "$1,6M" : "$1,5M"}</span>
          {stack && <span>$800K</span>}
          <span>$0</span>
        </div>
        <div className={"bars " + (stack ? "stacked" : "")}>
          {[56, 62, 69, 73, 81, 86, 94].map((v, i) => (
            <div
              key={i}
              style={
                stack
                  ? { height: 48 + i * 6.5 + "%", "--growth": 1.004 + i * 0.001 }
                  : undefined
              }
            >
              {stack ? (
                [38, 24, 16, 12, 10].map((n, j) => (
                  <span key={j} style={{ flex: n, background: palette[j] }} />
                ))
              ) : (
                <>
                  <span style={{ height: v + "%", "--growth": 1.002 + i * 0.002 }} />
                  <span style={{ height: v * 0.66 + "%", "--growth": 1.005 + i * 0.002 }} />
                </>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="bar-axis">
        <span>Dic</span>
        <span>Mar</span>
        <span>May</span>
      </div>
    </>
  );
}

function Overview() {
  return (
    <div className="overview-grid">
      <div className="widget">
        <MetricHead name="Saldo total ARS" value="$1.842.500" delta="+12,4%" />
        <SparkChart
          small
          fills
          series={[
            [132, 118, 96, 104, 78, 62, 40],
            [162, 150, 138, 132, 126, 112, 108],
          ]}
        />
        <Legend items={["Disponible", "En metas"]} values={["$1.292.500", "$550.000"]} />
      </div>

      <div className="widget">
        <MetricHead name="Ingresos vs. gastos" value="+$434.600" delta="Ahorro 30,6%" />
        <Bars />
        <Legend items={["Ingresos", "Gastos"]} values={["$1.420.000", "$985.400"]} />
      </div>

      <div className="widget">
        <MetricHead name="Distribución del mes" value="$985.400" />
        <div className="subscription">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="36" fill="none" stroke="var(--accent)" strokeWidth="12" />
            <circle
              cx="50"
              cy="50"
              r="36"
              fill="none"
              stroke="#078568"
              strokeWidth="12"
              strokeDasharray="142 226.19"
              transform="rotate(-90 50 50)"
            />
            <circle
              cx="50"
              cy="50"
              r="36"
              fill="none"
              stroke="#3cc9a5"
              strokeWidth="12"
              strokeDasharray="56 226.19"
              strokeDashoffset="-142"
              transform="rotate(-90 50 50)"
            />
            <text x="50" y="54" textAnchor="middle">
              63%
            </text>
          </svg>
          <div className="split">
            <div>
              <span>Esenciales</span>
              <b>$621.000</b>
              <small>63%</small>
            </div>
            <div>
              <span>Variables</span>
              <b>$364.400</b>
              <small>37%</small>
            </div>
          </div>
        </div>
      </div>

      <div className="widget arr">
        <MetricHead
          name="Gastos por categoría"
          value="$985.400"
          previous="Presupuesto: $1.040.000"
          delta="94,7% usado"
        />
        <div className="arr-body">
          <div className="arr-plot">
            <Bars stack />
          </div>
          <div className="countries">
            <div className="search-line">
              Categorías <span>5/5</span>
            </div>
            <small>✓ Ordenadas por monto</small>
            {[
              ["Vivienda", "$380.000"],
              ["Comida", "$241.000"],
              ["Servicios", "$132.400"],
              ["Transporte", "$118.000"],
              ["Otros", "$114.000"],
            ].map(([label, amount], i) => (
              <div key={label}>
                <i style={{ background: palette[i] }} />
                {label}
                <b>{amount}</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="trends">
        <div className="widget mini">
          <MetricHead name="Ingresos netos" value="$1.420.000" />
          <SparkChart
            small
            x={null}
            y={["$1,6M", "$0"]}
            series={[
              [84, 72, 66, 58, 52, 48, 42, 36, 30],
              [122, 114, 110, 102, 98, 94, 88, 84, 80],
            ]}
          />
          <Legend items={["Sueldo", "Freelance"]} values={["$1.050.000", "$370.000"]} />
        </div>
        <div className="widget mini">
          <MetricHead name="Tasa de ahorro" value="30,6%" />
          <SparkChart small x={null} y={["40%", "0%"]} fills series={[[150, 112, 98, 84, 72, 64, 54]]} />
        </div>
      </div>
    </div>
  );
}

const catNames = ["Vivienda", "Comida", "Servicios"];
function Breakdown() {
  return (
    <>
      <div className="filters">
        <span className="filter active">Vista: por categoría ▾</span>
        <span className="filter active">Moneda: ARS</span>
        <span className="filter">＋ Filtrar cuenta</span>
        <div className="switch muted">
          <span>semana</span>
          <span className="chosen">mes</span>
        </div>
      </div>
      <div className="break-work">
        <div className="filter-menu">
          {[
            "Vivienda",
            "Comida",
            "Servicios",
            "Transporte",
            "Suscripciones",
            "Salud",
            "Ocio",
            "Metas",
          ].map((v, i) => (
            <div className={i < 3 ? "chosen" : ""} key={v}>
              <span>{v}</span>
              {i < 3 ? <span>✓</span> : null}
            </div>
          ))}
        </div>
        <SparkChart
          positions={[0, 75, 160, 260, 360, 480, 600]}
          series={[
            [172, 152, 134, 114, 96, 76, 52],
            [176, 158, 146, 132, 120, 108, 98],
            [178, 168, 160, 152, 144, 136, 128],
          ]}
          y={["$400K", "$200K", "$0"]}
          x={["1 May", "15 May", "31 May"]}
        />
        <div className="break-countries">
          <div className="search-box">Categorías destacadas</div>
          <small>3 principales</small>
          {catNames.map((v, i) => (
            <div key={v}>
              <i style={{ background: palette[i] }}>✓</i>
              {v} <b>{["$380K", "$241K", "$132K"][i]}</b>
            </div>
          ))}
        </div>
      </div>
      <table className="break-table">
        <thead>
          <tr>
            {["Categoría", "Semana 1", "Semana 2", "Semana 3", "Total mes"].map((v) => (
              <th key={v}>{v}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {catNames.map((v, i) => (
            <tr key={v}>
              <th>
                <i className="dot" style={{ background: palette[i] }} />
                {v}
              </th>
              {[
                ["$380.000", "$0", "$0", "$380.000"],
                ["$58.400", "$61.200", "$60.800", "$241.000"],
                ["$44.000", "$52.100", "$36.300", "$132.400"],
              ][i].map((txt, j) => (
                <td key={j} style={{ background: `rgba(7,133,104,${0.05 + j * 0.035})` }}>
                  {txt}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function Flow() {
  const vals = [100, 44, 25, 31];
  const labels = ["Ingresos", "Fijos", "Variables", "Ahorro"];
  const amounts = ["$1.420.000", "$621.000", "$364.400", "$434.600"];
  return (
    <div className="funnel">
      <div className="funnel-steps">
        {labels.map((v, i) => (
          <div className="funnel-step" key={v}>
            <span>{v}</span>
            <strong>{vals[i]}%</strong>
            <small>{amounts[i]}</small>
            <div className="funnel-plot">
              <div
                className="funnel-bar"
                style={{ height: vals[i] + "%", background: i === 3 ? "#078568" : i === 0 ? "#054a3a" : "#3cc9a5" }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="funnel-insights">
        <div className="focus">
          <span>Margen disponible del mes</span>
          <strong>+$434.600</strong>
          <small>Transferencias internas excluidas para no distorsionar totales</small>
        </div>
        <div className="result">
          <span>Tasa de ahorro</span>
          <strong>30,6%</strong>
        </div>
      </div>
    </div>
  );
}

function Evolution() {
  const rows = [
    ["Feb 2026", "$1.180.000", "$890.000", "$290.000", "24,6%"],
    ["Mar 2026", "$1.260.000", "$915.000", "$345.000", "27,4%"],
    ["Abr 2026", "$1.340.000", "$948.000", "$392.000", "29,3%"],
    ["May 2026", "$1.420.000", "$985.400", "$434.600", "30,6%"],
  ];
  return (
    <>
      <table className="cohort-table">
        <thead>
          <tr>
            {["Mes", "Ingresos", "Gastos", "Saldo neto", "Ahorro"].map((v) => (
              <th key={v}>{v}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r[0]}>
              <th>
                <div>
                  <i className="dot" style={{ background: palette[i % palette.length] }} />
                  {r[0]}
                </div>
              </th>
              {r.slice(1).map((v, j) => (
                <td key={j} style={j < 3 ? { background: `rgba(7,133,104,${0.04 + i * 0.025})` } : undefined}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="cohort-chart">
        <div className="cohort-heading">
          <strong>Evolución acumulada de ahorro en ARS</strong>
          <div>
            <span>― real</span>
            <span>╌ ritmo estimado</span>
          </div>
        </div>
        <SparkChart
          small
          y={["$1,8M", "$0"]}
          x={["Feb", "Mar", "Abr", "May", "Jun"]}
          series={[[145, 118, 92, 62, 34]]}
        />
      </div>
    </>
  );
}

function ReportPanel({ tab, outgoing = false }) {
  const titles = [
    "Resumen del mes · ARS",
    "Gastos por categoría",
    "Flujo mensual",
    "Evolución de ahorro",
  ];
  return (
    <div
      className={"report " + (tab === 0 ? "overview" : "") + (outgoing ? " outgoing" : "")}
      aria-hidden={outgoing || undefined}
      role="tabpanel"
      id={outgoing ? undefined : "analytics-report-panel"}
      aria-labelledby={"analytics-tab-" + tab}
    >
      <div className="report-header">
        <span className="mark" aria-hidden="true">
          <TrendingUp size={13} strokeWidth={2.2} />
        </span>
        <strong>{titles[tab]}</strong>
        <div className="header-aside">
          <i className="status" />
          Datos de ejemplo
        </div>
      </div>
      <div className="report-body">
        {tab === 0 ? (
          <Overview />
        ) : tab === 1 ? (
          <Breakdown />
        ) : tab === 2 ? (
          <Flow />
        ) : (
          <Evolution />
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState(0);
  const [epoch, setEpoch] = useState(0);
  const [paused, setPaused] = useState(false);
  const [previous, setPrevious] = useState(null);
  const clock = useRef(0);
  const last = useRef(0);

  useEffect(() => {
    if (previous === null) return;
    const t = setTimeout(() => setPrevious(null), 500);
    return () => clearTimeout(t);
  }, [previous, epoch]);

  const choose = (n) => {
    if (n !== tab) setPrevious(tab);
    setTab(n);
    setEpoch((v) => v + 1);
    clock.current = 0;
  };

  useEffect(() => {
    last.current = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      if (!paused && !document.hidden) clock.current += now - last.current;
      last.current = now;
      if (clock.current >= 7000) {
        setPrevious(tab);
        setTab((prev) => (prev + 1) % 4);
        setEpoch((v) => v + 1);
        clock.current = 0;
      }
    }, 80);
    return () => clearInterval(timer);
  }, [paused, tab, epoch]);

  return (
    <section className="see-revenue-in-real-time-root" id="resumen-tiempo-real">
      <div className="container">
        <div className="heading">
          <p className="eyebrow">Resumen en tiempo real</p>
          <h2>Mirá tu saldo en tiempo real y cómo va tu mes</h2>
          <a href="/register">
            Empezar gratis <span className="arrow">›</span>
          </a>
        </div>

        <div
          className="stage-shell"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <div className="analytics-stage">
            {previous !== null && <ReportPanel tab={previous} outgoing />}
            <ReportPanel key={epoch} tab={tab} />
          </div>
        </div>

        <div className="tabs" role="tablist" aria-label="Capacidades del resumen">
          {tabs.map(([title, desc], i) => (
            <button
              key={title}
              id={"analytics-tab-" + i}
              role="tab"
              aria-selected={tab === i}
              aria-controls="analytics-report-panel"
              tabIndex={tab === i ? 0 : -1}
              onClick={() => choose(i)}
              onKeyDown={(e) => {
                const n =
                  e.key === "ArrowRight"
                    ? (i + 1) % 4
                    : e.key === "ArrowLeft"
                      ? (i + 3) % 4
                      : e.key === "Home"
                        ? 0
                        : e.key === "End"
                          ? 3
                          : null;
                if (n !== null) {
                  e.preventDefault();
                  choose(n);
                  document.getElementById("analytics-tab-" + n)?.focus();
                }
              }}
            >
              {tab === i && (
                <span
                  key={epoch}
                  className="progress"
                  style={{ animationPlayState: paused ? "paused" : "running" }}
                />
              )}
              <p>{title}</p>
              <small>{desc}</small>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
