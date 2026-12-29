import { useId } from "react";
import type { Assistant } from "./bot";

const palettes = {
  Menta: ["#d9ffdf", "#63efbc", "#078568", "#073d32"],
  Sol: ["#fff6bf", "#ffc85f", "#f17c35", "#703618"],
  Nube: ["#f0ffff", "#98e4ff", "#3596bc", "#113d55"],
};

export function Avatar({ name, size = 32 }: { name: Assistant; size?: number }) {
  const id = useId();
  const [light, mid, shadow, ink] = palettes[name];
  const mint = name === "Menta";
  const sun = name === "Sol";

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="35%" cy="24%" r="78%">
          <stop stopColor={light} />
          <stop offset=".58" stopColor={mid} />
          <stop offset="1" stopColor={shadow} />
        </radialGradient>
      </defs>
      {mint && (
        <g fill="#18bf83">
          <path d="M49 28Q29 29 28 8Q48 6 49 28" />
          <path d="M49 26Q47 3 74 3Q71 25 49 26" fill="#78e895" />
        </g>
      )}
      <g fill={`url(#${id})`}>
        {sun ? (
          <path d="M37 18C43 1 60 1 65 19C82 10 94 23 85 40C103 46 100 64 83 68C88 86 70 94 60 82C50 100 34 94 33 79C14 86 6 70 18 58C0 50 5 33 21 32C18 18 28 12 37 18Z" />
        ) : mint ? (
          <path d="M7 63C7 37 25 22 50 22S93 37 93 63C93 86 74 94 50 94S7 86 7 63Z" />
        ) : (
          <path d="M21 42C14 36 12 14 23 14Q35 15 40 25Q51 22 60 25C66 15 78 10 82 17Q87 27 80 42C101 56 92 91 50 91C9 91 0 58 21 42Z" />
        )}
      </g>
      <path d={sun ? "M30 31Q34 27 38 27" : "M23 46Q26 38 35 36"} stroke="white" opacity=".65" strokeWidth="5" strokeLinecap="round" fill="none" />
      <g transform={sun ? "translate(0 -5)" : undefined}>
        {[34, 66].map((x) => (
          <g key={x}>
            <ellipse cx={x < 50 ? 24 : 76} cy="66" rx="7" ry="4" fill="#ff8870" opacity=".6" />
            {sun ? (
              <path d={`M${x - 6} 56q6 -11 12 0`} stroke={ink} strokeWidth="4" strokeLinecap="round" fill="none" />
            ) : (
              <>
                <ellipse cx={x} cy="55" rx="5" ry="7.5" fill={ink} />
                <circle cx={x + 1} cy="52" r="1.7" fill="white" />
              </>
            )}
          </g>
        ))}
        {sun ? (
          <path d="M41 62Q50 65 59 62C58 77 42 77 41 62Z" fill={ink} />
        ) : (
          <path d={mint ? "M43 64Q50 74 57 64" : "M40 64Q45 71 50 63Q55 71 60 64"} fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
}
