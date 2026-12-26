import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { staticFile } from "remotion";
import { theme } from "../theme";

interface KenBurnsImageProps {
  src: string;
  /** Durée du plan en secondes. */
  durationSec: number;
  /** Quand true, ajoute un léger tremblement caméra (scènes surnaturelles). */
  shake?: boolean;
}

export const KenBurnsImage: React.FC<KenBurnsImageProps> = ({
  src,
  durationSec,
  shake = false,
}) => {
  const frame = useCurrentFrame(); // frame LOCAL du plan (0 à duration-1, grâce au Sequence parent)
  const { fps } = useVideoConfig();
  const localDuration = durationSec * fps;

  // Ken Burns : scale 1 → 1.08 + pan lent, easing inOut, toujours clampé.
  const scale = interpolate(frame, [0, localDuration], [1, 1.08], {
    easing: theme.ease.inOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panX = interpolate(frame, [0, localDuration], [-30, 30], {
    easing: theme.ease.inOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panY = interpolate(frame, [0, localDuration], [-20, 20], {
    easing: theme.ease.inOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Tremblement déterministe (surnaturel) : micro-mouvements sin combinés.
  let shakeTx = 0;
  let shakeTy = 0;
  let shakeS = 1;
  if (shake) {
    const t = frame / 7;
    shakeTx = Math.sin(t * 2.3) * 6 + Math.cos(t * 1.7) * 4;
    shakeTy = Math.cos(t * 1.9) * 5 + Math.sin(t * 2.7) * 3;
    shakeS = 1 + Math.sin(t * 3.1) * 0.008;
  }

  const totalScale = scale * shakeS;
  const totalTx = panX + shakeTx;
  const totalTy = panY + shakeTy;

  // L'image est plus grande que la comp (2K) : on utilise objectFit cover et on
  // centre. Le container clippe à la taille de la comp.
  return (
    <div
      style={{
        position: "absolute",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: theme.colors.bg,
      }}
    >
      <img
        src={staticFile(src)}
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate(-50%, -50%) scale(${totalScale}) translate(${totalTx}px, ${totalTy}px)`,
          transformOrigin: "50% 50%",
        }}
        alt=""
      />
    </div>
  );
};
