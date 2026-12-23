"use client";

import artwork from "./artwork.json";

const scenarios = [
  {
    title: "Control diario desde el celular",
    text: "Registrá gastos e ingresos en segundos apenas hacés una compra, con tus cuentas y categorías siempre a mano.",
    href: "/register",
    artIndex: 0,
  },
  {
    title: "Balance mensual en escritorio",
    text: "Analizá ingresos, gastos y saldos consolidados en ARS con filtros claros para cerrar cada mes sin dudas.",
    href: "/register",
    artIndex: 1,
  },
  {
    title: "Metas de ahorro sin planillas",
    text: "Seguí tus objetivos con aportes manuales y presupuestos por categoría, sin fórmulas ni archivos sueltos.",
    href: "/register",
    artIndex: 2,
  },
];

function ArrowDiagonal() {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 9L9 3M9 7V3H5" />
    </svg>
  );
}

export default function App() {
  function handleGlow(e) {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--glow-x", `${e.clientX - rect.left}px`);
    card.style.setProperty("--glow-y", `${e.clientY - rect.top}px`);
  }

  return (
    <div className="built-for-every-team-root" id="como-funciona">
      <section className="roles-section" aria-labelledby="roles-heading">
        <div className="container">
          <div className="section-heading">
            <div className="heading-copy">
              <p className="eyebrow">Hecho para tu rutina</p>
              <h2 id="roles-heading">
                Una sola herramienta para
                <br />
                cada momento de tu plata
              </h2>
            </div>
            <div className="intro">
              <p>
                Ya sea anotando un café al paso o revisando el cierre del mes en
                casa, Finanstly mantiene tus números claros y sincronizados.
              </p>
            </div>
          </div>

          <div className="cards-grid">
            {scenarios.map((item, i) => (
              <a
                className={`role-card card-${i}`}
                href={item.href}
                key={item.title}
                onPointerMove={handleGlow}
              >
                <div className="card-lift">
                  <div className="card-background" />
                  <div
                    className="art"
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: artwork[item.artIndex] }}
                  />
                  <span className="link-arrow" aria-hidden="true">
                    <ArrowDiagonal />
                  </span>
                  <p className="role-title">{item.title}</p>
                  <p className="role-description">{item.text}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
