"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { BarChart3, PiggyBank, ShieldCheck, Wallet } from "lucide-react";

const quoteText =
  "Dejé las planillas desordenadas [wallet] y las notas sueltas. Ahora abro Finanstly, veo mis cuentas, [chart] mis presupuestos y [savings] mis metas — y en 30 segundos [shield] sé exactamente cómo viene el mes.";

const iconMap = {
  wallet: { Icon: Wallet, tilt: -2.2, bg: "linear-gradient(160deg, #099978, #054a3a)" },
  chart: { Icon: BarChart3, tilt: 2.8, bg: "linear-gradient(160deg, #18a883, #078568)" },
  savings: { Icon: PiggyBank, tilt: -3.5, bg: "linear-gradient(160deg, #3cc9a5, #078568)" },
  shield: { Icon: ShieldCheck, tilt: 1.8, bg: "linear-gradient(160deg, #078568, #07382c)" },
};

function Tile({ name }) {
  const { Icon, tilt, bg } = iconMap[name];
  return (
    <span className="tile" style={{ transform: `rotate(${tilt}deg)`, background: bg }} aria-hidden="true">
      <Icon className="tile-svg" strokeWidth={2.1} />
    </span>
  );
}

function Words() {
  let index = 0;
  return quoteText
    .split(/(\[[a-z]+\]|[ \u00a0])/)
    .filter(Boolean)
    .map((word, i) => {
      if (/^[ \u00a0]$/.test(word)) return word;
      if (word[0] === "[") {
        const key = word.slice(1, -1);
        return (
          <span key={i} className="quote-icon" style={{ "--c": index++ }}>
            <Tile name={key} />
          </span>
        );
      }
      return (
        <span key={i} className="word">
          {[...word].map((c, k) => (
            <span key={k} style={{ "--c": index++ }}>
              {c}
            </span>
          ))}
        </span>
      );
    });
}

const TOTAL_CHARS = quoteText.replace(/\[[a-z]+\]/g, "X").replace(/\s/g, "").length;

export default function App() {
  const section = useRef(null);
  const block = useRef(null);
  const caption = useRef(null);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let current = null;
    let target = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    function measure() {
      const el = section.current;
      const bq = block.current;
      const cap = caption.current;
      if (!el || !bq || !cap) return;
      const h = window.innerHeight;
      const small = window.innerWidth < 900 || reduced.matches;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - h * 0.6);
      const progress = Math.max(0, Math.min(1, (h * 0.65 - rect.top) / total));
      target = small ? 1 : progress;
      bq.style.setProperty("--reveal-raw", String(target));
      cap.style.setProperty("--quote-caption", String(target));
      if (current === null) current = target;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }

    function tick(now) {
      const bq = block.current;
      if (!bq) {
        raf = 0;
        return;
      }
      const dt = Math.min(64, now - last || 16);
      last = now;
      current += (target - current) * (1 - Math.exp(-dt / 130));
      if (Math.abs(target - current) < 0.0008) current = target;
      bq.style.setProperty("--reveal", String(current));
      raf = current === target ? 0 : requestAnimationFrame(tick);
    }

    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <section
      className="glam-ai-testimonial-root"
      id="testimonio"
      ref={section}
      aria-label="Testimonio representativo de uso"
    >
      <div className="quote-track">
        <div className="quote-stick">
          <figure>
            <p className="quote-tag">Caso representativo de uso</p>
            <blockquote
              ref={block}
              className="quote-reveal"
              style={{ "--quote-chars": TOTAL_CHARS }}
            >
              <Words />
            </blockquote>
            <figcaption ref={caption}>
              <span className="author">
                <span className="monogram" aria-hidden="true">
                  UI
                </span>
                <span>Usuaria independiente</span>
              </span>
              <i aria-hidden="true" />
              <span className="role">Buenos Aires · Finanzas en ARS</span>
              <i aria-hidden="true" />
              <span className="brand-chip">
                <Image src="/logo.png" alt="Logo de Finanstly" width={18} height={18} />
                Finanstly
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
