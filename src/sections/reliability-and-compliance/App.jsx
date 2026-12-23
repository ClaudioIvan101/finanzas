"use client";

import React, { useEffect, useRef, useState } from "react";
import { Binary, Database, KeyRound, ShieldCheck } from "lucide-react";

const securityPillars = [
  {
    Icon: Binary,
    title: "Centavos enteros",
    desc: "Cálculos exactos sin errores de coma flotante.",
  },
  {
    Icon: Database,
    title: "Aislamiento por usuario",
    desc: "Cada cuenta, movimiento y meta vive filtrada por tu ID en PostgreSQL.",
  },
  {
    Icon: KeyRound,
    title: "Neon Auth + Google OAuth",
    desc: "Sesiones seguras y acceso simple con tu cuenta verificada.",
  },
  {
    Icon: ShieldCheck,
    title: "Sin claves bancarias",
    desc: "No conectamos bancos ni pedimos tokens o contraseñas externas.",
  },
];

function Arrow() {
  return (
    <svg className="arrow" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path className="shaft" d="M0 5h7" />
      <path className="tip" d="M1 1l4 4-4 4" />
    </svg>
  );
}

function SecurityOrbit() {
  return (
    <div className="globe" aria-hidden="true">
      <svg className="orbit-svg" viewBox="0 0 1080 390" fill="none">
        <defs>
          <radialGradient id="rel-core-glow" cx="50%" cy="55%" r="52%">
            <stop offset="0%" stopColor="#18a883" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#078568" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#031a14" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="rel-arc-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3cc9a5" stopOpacity="0" />
            <stop offset="50%" stopColor="#a8ebd8" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#3cc9a5" stopOpacity="0" />
          </linearGradient>
        </defs>
        <ellipse cx="540" cy="260" rx="460" ry="190" fill="url(#rel-core-glow)" />
        <ellipse cx="540" cy="360" rx="490" ry="270" stroke="url(#rel-arc-grad)" strokeWidth="1.2" opacity="0.6" />
        <ellipse cx="540" cy="360" rx="380" ry="215" stroke="url(#rel-arc-grad)" strokeWidth="1.2" opacity="0.45" />
        <ellipse cx="540" cy="360" rx="265" ry="155" stroke="rgba(168,235,216,0.28)" strokeDasharray="4 6" strokeWidth="1.2" />
        <circle className="node" cx="242" cy="195" r="5" fill="#3cc9a5" />
        <circle className="node delay" cx="838" cy="195" r="5" fill="#3cc9a5" />
        <circle cx="540" cy="145" r="6" fill="#a8ebd8" />
        <circle className="pulse" cx="540" cy="145" r="18" stroke="#5ee0bd" strokeWidth="1.2" />
      </svg>

      <div className="caption left">
        <p>PostgreSQL aislado</p>
        <small>Consultas acotadas al usuario autenticado</small>
      </div>
      <div className="caption right">
        <p>Cero redondeos raros</p>
        <small>Aritmética entera en centavos ARS</small>
      </div>

      <p className="uptime">
        <strong>ARS · 0%</strong>
        <span>errores de coma flotante</span>
      </p>
    </div>
  );
}

function IntegerCentsPopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const timer = useRef(null);
  const show = () => {
    clearTimeout(timer.current);
    setOpen(true);
  };
  const hide = () => {
    timer.current = setTimeout(() => setOpen(false), 120);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onOutside = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside);
    };
  }, []);

  return (
    <span className="offline" ref={ref} onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? "cents-info" : undefined}
        onFocus={show}
        onBlur={hide}
        onClick={() => setOpen((v) => !v)}
      >
        Centavos enteros
      </button>
      {open && (
        <div id="cents-info" role="dialog" aria-label="Centavos enteros" className="popover">
          <b>Precisión exacta en pesos</b>
          <span>
            Cada monto se guarda como número entero en centavos dentro de PostgreSQL. Así evitamos diferencias de redondeo al sumar cuentas, transferencias o presupuestos.
          </span>
          <a href="/register">
            Empezar de forma segura
            <Arrow />
          </a>
        </div>
      )}
    </span>
  );
}

export default function App() {
  return (
    <section className="reliability-and-compliance-root" id="seguridad">
      <div className="container">
        <div className="heading">
          <p className="eyebrow">Seguridad y privacidad</p>
          <h2>
            Privacidad y seguridad
            <br />
            de nivel financiero.
          </h2>
          <a className="learn" href="/register">
            Creá tu cuenta protegida
            <Arrow />
          </a>
        </div>

        <SecurityOrbit />

        <div className="mobile-captions">
          PostgreSQL aislado por usuario
          <br />
          Aritmética exacta en centavos ARS
        </div>

        <div className="badges">
          <div className="dividers" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          {securityPillars.map(({ Icon, title, desc }, i) => (
            <div className="badge" key={title}>
              <div className="orb">
                <span className="orb-ring" aria-hidden="true" />
                <span className="orb-icon">
                  <Icon size={28} strokeWidth={1.75} />
                </span>
              </div>
              <div className="badge-label">
                {i === 0 ? <IntegerCentsPopover /> : <strong>{title}</strong>}
                <p className="badge-desc">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
