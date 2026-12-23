"use client";

import React from "react";
import Image from "next/image";

function BrandTile() {
  return (
    <span className="brand-tile">
      <Image src="/logo.png" alt="Logo de Finanstly" width={40} height={40} />
    </span>
  );
}

function AnimatedRing() {
  return (
    <div className="ring-art" aria-hidden="true">
      <svg className="ring-svg" viewBox="0 0 820 820" fill="none">
        <circle cx="410" cy="410" r="245" stroke="rgba(168,235,216,0.16)" strokeWidth="1.5" />
        <circle cx="410" cy="410" r="305" stroke="rgba(94,224,189,0.22)" strokeWidth="1.5" strokeDasharray="3 12" />
        <circle cx="410" cy="410" r="365" stroke="rgba(168,235,216,0.1)" strokeWidth="1.5" />
      </svg>
      <div className="ring-sweep" />
    </div>
  );
}

export default function App() {
  return (
    <section
      className="revenueos-closing-call-to-root"
      id="cierre"
      aria-labelledby="closing-cta-heading"
    >
      <div className="cta-band">
        <div className="glow" aria-hidden="true" />
        <div className="container">
          <div className="cta-card">
            <AnimatedRing />
            <div className="cta-content">
              <BrandTile />
              <div className="cta-copy">
                <h2 id="closing-cta-heading">
                  Tomá el control de tus finanzas personales hoy.
                </h2>
                <p>
                  Creá tu cuenta en minutos y empezá a registrar tus ingresos, gastos,
                  presupuestos y metas en ARS con total claridad.
                </p>
              </div>
              <div className="cta-actions">
                <a className="button primary" href="/register">
                  Crear mi cuenta
                </a>
                <a className="button secondary" href="/login">
                  Ingresar
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
