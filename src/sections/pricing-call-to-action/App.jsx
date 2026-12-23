"use client";

import React from "react";

const rays = [
  4, 9, 14, 19, 24, 29, 34, 39, 44, 49, 54, 59, 64, 69, 74, 79, 84, 89, 94,
];

function EmeraldWave() {
  return (
    <>
      <div className="chart-rays" aria-hidden="true">
        {rays.map((pct, i) => (
          <span key={i} style={{ left: `${pct}%` }} />
        ))}
      </div>
      <div className="chart-glow" aria-hidden="true" />
      <svg
        className="chart-line"
        viewBox="0 0 1200 320"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="pricing-cta-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5ee0bd" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#054a3a" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="pricing-cta-stroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3cc9a5" stopOpacity="0.25" />
            <stop offset="50%" stopColor="#a8ebd8" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#5ee0bd" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        <path
          d="M0 280 C160 272, 260 235, 390 210 C540 182, 650 188, 790 130 C920 76, 1040 62, 1200 28 L1200 320 L0 320 Z"
          fill="url(#pricing-cta-area)"
        />
        <path
          d="M0 280 C160 272, 260 235, 390 210 C540 182, 650 188, 790 130 C920 76, 1040 62, 1200 28"
          fill="none"
          stroke="url(#pricing-cta-stroke)"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
        <circle cx="910" cy="84" r="6" fill="#a8ebd8" />
        <circle cx="910" cy="84" r="14" fill="#5ee0bd" fillOpacity="0.28" />
      </svg>
    </>
  );
}

export default function App() {
  return (
    <section
      className="pricing-call-to-action-root"
      id="empezar-gratis"
      aria-labelledby="pricing-cta-heading"
    >
      <div className="pricing-card">
        <EmeraldWave />
        <div className="pricing-content">
          <div className="pricing-copy">
            <h2 id="pricing-cta-heading">
              Empezá gratis hoy.
              <br className="desktop-break" /> Sin planillas, sin conectar tu banco.
            </h2>
            <p className="description">
              Cuentas en pesos, transferencias internas, categorías, presupuestos y metas
              <br className="desktop-break" /> en un solo lugar, claro y rápido desde el primer día.
            </p>
          </div>
          <div className="pricing-actions">
            <div className="buttons">
              <a className="button button-demo" href="/login">
                Ya tengo cuenta
              </a>
              <span className="glass">
                <span className="glass-halo" aria-hidden="true" />
                <a className="button button-start" href="/register">
                  Crear cuenta gratis
                </a>
              </span>
            </div>
            <p className="fine-print">
              Sin tarjeta. Sin claves bancarias.{" "}
              <a href="#seguridad">Conocé cómo protegemos tus datos</a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
