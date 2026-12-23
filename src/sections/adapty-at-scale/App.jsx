"use client";

import { useEffect, useRef, useState } from "react";

function Shimmer() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const cols = 32;
    const rows = 14;
    let lights = [];
    let timer = 0;

    const draw = (initial = false) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (initial) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        lights = Array.from({ length: cols * rows }, () => Math.random() * 0.38);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const stepX = w / cols;
      const stepY = h / rows;
      lights.forEach((opacity, i) => {
        if (!initial && Math.random() < 0.04) {
          lights[i] = Math.random() * 0.38;
        }
        const x = (i % cols) * stepX + stepX * 0.35;
        const y = Math.floor(i / cols) * stepY + stepY * 0.35;
        ctx.fillStyle = `rgba(168, 235, 216, ${lights[i]})`;
        ctx.fillRect(x, y, 2.5, 2.5);
      });
    };

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => draw(true))
        : null;
    if (ro) ro.observe(canvas);
    draw(true);
    if (!reduced) {
      timer = window.setInterval(() => {
        if (!document.hidden) draw();
      }, 65);
    }

    return () => {
      window.clearInterval(timer);
      if (ro) ro.disconnect();
    };
  }, []);

  return (
    <span className="shimmer" aria-hidden="true">
      <canvas ref={ref} />
    </span>
  );
}

function Stat({ value, suffix = "", label, sub }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || value === 0) return;

    let frame = 0;
    let first = true;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (first) {
          first = false;
          if (
            entry.boundingClientRect.top < window.innerHeight &&
            entry.boundingClientRect.bottom > 0
          ) {
            io.disconnect();
            return;
          }
        }
        if (entry.isIntersecting) {
          io.disconnect();
          if (
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ) {
            return;
          }
          let start;
          const animate = (time) => {
            if (start === undefined) start = time;
            const p = Math.min(1, (time - start) / 700);
            const eased = 1 - (1 - p) ** 3;
            setShown(Math.round(value * eased));
            if (p < 1) frame = requestAnimationFrame(animate);
          };
          frame = requestAnimationFrame(animate);
        }
      },
      { rootMargin: "-10% 0px -10% 0px" }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <div className="stat" ref={ref}>
      <p className="number">
        <span className="reserve">
          {value}
          {suffix}
        </span>
        <span className="count">
          {shown}
          {suffix}
        </span>
      </p>
      <p className="label">{label}</p>
      <p className="sub">{sub}</p>
    </div>
  );
}

export default function App() {
  const bandRef = useRef(null);
  const spotRef = useRef(null);
  const [active, setActive] = useState(false);

  function handleMove(e) {
    if (e.pointerType === "touch") return;
    if (
      !window.matchMedia(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
      ).matches
    ) {
      return;
    }
    const band = bandRef.current;
    const spot = spotRef.current;
    if (!band || !spot) return;
    const r = band.getBoundingClientRect();
    spot.style.setProperty("--x", `${e.clientX - r.left}px`);
    spot.style.setProperty("--y", `${e.clientY - r.top}px`);
    setActive(true);
  }

  return (
    <div className="adapty-at-scale-root" id="seguridad">
      <section
        id="scale"
        onPointerMove={handleMove}
        onPointerLeave={() => setActive(false)}
        aria-label="Precisión y privacidad de Finanstly"
      >
        <div className="band" ref={bandRef}>
          <div className="backdrop" aria-hidden="true" />
          <div className="grid-pattern" aria-hidden="true" />
          <Shimmer />
          <span className="torch" aria-hidden="true">
            <span ref={spotRef} className={`spot ${active ? "on" : ""}`} />
          </span>

          <div className="container">
            <div className="badge-pill">Precisión y privacidad desde el día uno</div>
            <h2>
              Números exactos en pesos,
              <br />
              bajo tu control total
            </h2>

            <div className="stats">
              <Stat
                value={0}
                suffix="%"
                label="Exactitud en centavos"
                sub="0% error de redondeo"
              />
              <i aria-hidden="true" />
              <Stat
                value={5}
                label="5 vistas integradas"
                sub="Resumen, Movimientos, Cuentas, Presupuestos y Categorías"
              />
              <i aria-hidden="true" />
              <Stat
                value={100}
                suffix="%"
                label="100% en ARS"
                sub="Fechas y formato argentino"
              />
              <i aria-hidden="true" />
              <Stat
                value={0}
                label="0 claves bancarias"
                sub="Registro manual y privado"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
