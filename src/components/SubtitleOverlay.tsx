import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme, type Theme } from "../theme";
import { SUBTITLES } from "../lib/subtitles";

interface SubtitleOverlayProps {
  /** Temps de début de l'acte en secondes (décalage pour récaler les sous-titres). */
  actStartSec: number;
  /** Durée de l'acte en secondes. */
  actDurationSec: number;
}

export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({
  actStartSec,
  actDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = actStartSec + frame / fps;

  // Trouver le sous-titre actif à cet instant.
  const active = SUBTITLES.find((s) => timeSec >= s.start && timeSec < s.end);

  if (!active) return null;

  // Progression d'entrée/sortie du sous-titre (±12 frames autour des bornes).
  const startFrame = (active.start - actStartSec) * fps;
  const endFrame = (active.end - actStartSec) * fps;
  const inFrame = Math.max(0, frame - startFrame);
  const outFrame = Math.max(0, endFrame - frame);

  const inOpacity = interpolate(inFrame, [0, 12], [0, 1], {
    easing: theme.ease.out,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const outOpacity = interpolate(outFrame, [0, 12], [1, 0], {
    easing: theme.ease.in,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(inOpacity, outOpacity);

  if (opacity <= 0) return null;

  const p = spring({ frame: frame - startFrame, fps, config: theme.spring.smooth });
  const rise = interpolate(p, [0, 1], [30, 0]);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 180,
        left: "10%",
        right: "10%",
        textAlign: "center",
        opacity,
        transform: `translateY(${rise}px)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "inline-block",
          font: `700 44px ${theme.fonts.display}`,
          color: "#ffffff",
          textShadow:
            "0 2px 4px rgba(0,0,0,0.8), 0 0 20px rgba(124, 58, 237, 0.35)",
          padding: "10px 20px",
          borderRadius: 10,
          background: "rgba(0, 0, 0, 0.45)",
          backdropFilter: "blur(4px)",
        }}
      >
        {active.text}
      </div>
    </div>
  );
};
