export const iconColors = [
  "ivory", "coral", "orange", "yellow", "green", "blue", "purple", "pink",
] as const;

export type IconColor = (typeof iconColors)[number];

export const palette = {
  ivory: { label: "Marfil", swatch: "#f7f5ee", light: "#505452" },
  coral: { label: "Coral", swatch: "#ff716b", light: "#c43938" },
  orange: { label: "Naranja", swatch: "#ff984c", light: "#ad4a00" },
  yellow: { label: "Amarillo", swatch: "#ffd34c", light: "#886100" },
  green: { label: "Verde", swatch: "#51d58b", light: "#087747" },
  blue: { label: "Azul", swatch: "#62adff", light: "#1763bd" },
  purple: { label: "Morado", swatch: "#b294ff", light: "#703ab6" },
  pink: { label: "Rosa", swatch: "#ff85bc", light: "#b32269" },
};

export function iconStyle(color?: IconColor | null, highlighted = true) {
  const tone = color && palette[color];
  if (!tone) return undefined;
  return {
    color: `light-dark(${tone.light}, ${tone.swatch})`,
    backgroundColor: highlighted
      ? "color-mix(in srgb, currentColor 13%, transparent)"
      : undefined,
  };
}
