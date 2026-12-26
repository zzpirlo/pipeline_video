import type { SpringConfig } from "remotion";

/**
 * Thème unique du projet — occulte / sombre / thriller africain.
 * Une seule couleur hero (violet) par frame maximum.
 */
export const theme = {
  colors: {
    bg: "#050508",        // 60% base — très sombre
    base: "#0a0a0f",      // surfaces
    surface: "#12121a",
    hero: "#7c3aed",      // violet occulte — 10%, UN seul élément lumineux par frame
    accent: "#22d3ee",    // accent secondaire
    text: "#f4f4f5",
    dim: "#94a3b8",
    danger: "#ef4444",
  },
  ease: {
    out: (v: number) => 1 - Math.pow(1 - v, 3),
    in: (v: number) => Math.pow(v, 3),
    inOut: (v: number) =>
      v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2,
  },
  spring: {
    smooth: { damping: 22, stiffness: 140 } as SpringConfig,
    snappy: { damping: 14, stiffness: 90 } as SpringConfig,
  },
  fonts: {
    display: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  fps: 24,
  width: 1920,
  height: 1080,
} as const;

export type Theme = typeof theme;

/** Mots déclencheurs d'un tremblement caméra (scènes surnaturelles/occultes) */
export const SUPERNATURAL_KEYWORDS = [
  "magie", "magique", "sorcier", "sorcière", "sorcellerie",
  "noir", "noire", "occult", "démon", "diable", "sang",
  "apparaitre", "apparaître", "nulle part", "invisible", "rituel",
];

/** Retourne true si le texte évoque une scène surnaturelle (déclenche le shake). */
export function isSupernatural(text: string): boolean {
  const t = text.toLowerCase();
  return SUPERNATURAL_KEYWORDS.some((k) => t.includes(k));
}
