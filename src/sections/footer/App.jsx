"use client";

import React, { useRef } from "react";
import Image from "next/image";

const groups = [
  {
    title: "Producto",
    links: [
      { text: "Resumen", href: "/dashboard" },
      { text: "Categorías", href: "/categorias" },
      { text: "Presupuestos", href: "/presupuestos" },
      { text: "Metas", href: "/metas" },
      { text: "Cuentas", href: "/cuentas" },
    ],
  },
  {
    title: "Plataforma",
    links: [
      { text: "Cómo funciona", href: "#como-funciona" },
      { text: "Funciones", href: "#funciones" },
      { text: "Seguridad", href: "#seguridad" },
    ],
  },
  {
    title: "Cuenta",
    links: [
      { text: "Ingresar", href: "/login" },
      { text: "Crear cuenta", href: "/register" },
    ],
  },
];

function FooterLink({ link }) {
  const line = useRef(null);
  return (
    <span
      className="footer-link"
      onMouseEnter={() => {
        if (!line.current) return;
        line.current.style.transformOrigin = "left";
        line.current.style.transform = "scaleX(1)";
      }}
      onMouseLeave={(e) => {
        if (!line.current) return;
        const r = e.currentTarget.getBoundingClientRect();
        line.current.style.transformOrigin = e.clientX - r.left < r.width / 2 ? "left" : "right";
        line.current.style.transform = "scaleX(0)";
      }}
    >
      <a href={link.href}>{link.text}</a>
      <i ref={line} aria-hidden="true" />
    </span>
  );
}

export default function App() {
  return (
    <footer className="footer-root" aria-label="Pie de página de Finanstly">
      <div className="footer-stage">
        <div className="footer-inner">
          <div className="footer-top">
            <div className="brand-block">
              <a className="brand" href="#inicio" aria-label="Finanstly — inicio">
                <span className="brand-logo-wrap">
                  <Image src="/logo.png" alt="Logo de Finanstly" width={28} height={28} />
                </span>
                <span className="brand-name">Finanstly</span>
              </a>
              <p className="brand-desc">
                Finanzas personales en pesos argentinos, simples, claras y privadas.
              </p>
            </div>

            <div className="columns">
              {groups.map((group) => (
                <section className="link-group" key={group.title}>
                  <h3>{group.title}</h3>
                  <ul>
                    {group.links.map((link) => (
                      <li key={link.text}>
                        <FooterLink link={link} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>

          <div className="footer-bottom">
            <p>© 2026 Finanstly. Hecho para organizar tus finanzas personales en ARS.</p>
            <span className="currency-badge">ARS · $</span>
          </div>
        </div>

        <div className="wordmark-wrap" aria-hidden="true">
          <span className="wordmark-text">Finanstly</span>
        </div>
      </div>
    </footer>
  );
}
