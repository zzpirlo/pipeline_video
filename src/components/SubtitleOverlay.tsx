import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme, type Theme } from "../theme";
import { SUBTITLES } from "../lib/subtitles";

interface SubtitleOverlayProps {
  /** Temps de début absolu de l'acte (secondes) — pour caler les sous-titres sur l'audio. */
  actStartSec: number;
  /** Durée de l'acte en secondes. */
  actDurationSec: number;
}

/** Sous-titres cinéma : typographie nette, ombre portée marquée, apparition fluide. */
export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({
  actStartSec,
  actDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = actStartSec + frame / fps;

  // Trouver le sous-titre actif à cet instant (temps absolu).
  const active = SUBTITLES.find((s) => timeSec >= s.start && timeSec < s.end);

  if (!active) return null;

  // Fenêtre d'entrée/sortie du sous-titre (±12 frames autour des bornes).
  const startFrame = Math.round((active.start - actStartSec) * fps);
  const endFrame = Math.round((active.end - actStartSec) * fps);
  const inFrame = Math.max(0, frame - startFrame);
  // outFrame vaut 0 à la fin du sous-titre, 12+ quand on est encore loin de la fin.
  const outFrame = Math.max(0, frame - (endFrame - 12));

  const inOpacity = interpolate(inFrame, [0, 12], [0, 1], {
    easing: theme.ease.out,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Opacité de sortie : 1 jusqu'à 12 frames avant la fin, puis fondu enchaîné jusqu'à 0.
  const outOpacity = interpolate(outFrame, [0, 12], [1, 0], {
    easing: theme.ease.in,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(inOpacity, outOpacity);

  if (opacity <= 0) return null;

  // Apparition fluide : léger mouvement de bas en haut.
  const p = spring({ frame: frame - startFrame, fps, config: theme.spring.smooth });
  const rise = interpolate(p, [0, 1], [40, 0]);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 160,
        left: "10%",
        right: "10%",
        textAlign: "center",
        opacity,
        zIndex: 200,
        transform: `translateY(${rise}px)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "inline-block",
          font: `700 46px ${theme.fonts.display}`,
          color: "#ffffff",
          textShadow:
            "0 3px 6px rgba(0,0,0,0.9), 0 0 18px rgba(124, 58, 237, 0.4)",
          padding: "12px 24px",
          borderRadius: 12,
          background: "rgba(0, 0, 0, 0.55)",
          backdropFilter: "blur(6px)",
          border: "1px solid rgba(255, 255, 255, 0.15)",
        }}
      >
        {active.text}
      </div>
    </div>
  );
};
