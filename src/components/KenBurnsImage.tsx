import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { staticFile } from "remotion";
import { theme, isSupernatural } from "../theme";

interface KenBurnsImageProps {
  src: string;
  /** Durée du plan en secondes. */
  durationSec: number;
  /** Quand true, ajoute un tremblement caméra (scènes surnaturelles). */
  shake?: boolean;
  /** Index du plan dans l'acte (pour varier le mouvement d'un plan à l'autre). */
  planIndex?: number;
}

/** Calcule le mouvement de caméra d'un plan : alternance douce zoom-in / zoom-out / pan. */
function cameraMotion(planIndex: number) {
  const type = planIndex % 4;
  switch (type) {
    case 0: // zoom-in lent + pan droite douce
      return { zoomTo: 1.035, panX: [-9, 9], panY: [-6, 6] };
    case 1: // zoom neutre + pan gauche douce
      return { zoomTo: 1.00, panX: [9, -9], panY: [-6, 6] };
    case 2: // zoom-in modéré + pan bas doux
      return { zoomTo: 1.035, panX: [-6, 6], panY: [-9, 9] };
    case 3: // zoom neutre léger + pan haut doux
      return { zoomTo: 1.01, panX: [6, -6], panY: [6, -6] };
    default:
      return { zoomTo: 1.02, panX: [-9, 9], panY: [-9, 9] };
  }
}

export const KenBurnsImage: React.FC<KenBurnsImageProps> = ({
  src,
  durationSec,
  shake = false,
  planIndex = 0,
}) => {
  const frame = useCurrentFrame(); // frame LOCAL du plan (0 à duration-1, grâce au Sequence parent)
  const { fps } = useVideoConfig();
  const localDuration = durationSec * fps;

  const { zoomTo, panX, panY } = cameraMotion(planIndex ?? 0);

  // Ken Burns : easing fluide inOut, toujours clampé. Mouvement très soft (cinéma posé).
  const scale = interpolate(frame, [0, localDuration], [1, zoomTo], {
    easing: theme.ease.inOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panXpx = interpolate(frame, [0, localDuration], panX, {
    easing: theme.ease.inOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panYpx = interpolate(frame, [0, localDuration], panY, {
    easing: theme.ease.inOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Tremblement de caméra dynamique très léger (scènes surnaturelles / tension).
  let shakeTx = 0;
  let shakeTy = 0;
  let shakeS = 1;
  if (shake) {
    const t = frame / 8;
    shakeTx = Math.sin(t * 2.0) * 4 + Math.cos(t * 1.5) * 3;
    shakeTy = Math.cos(t * 1.8) * 3 + Math.sin(t * 2.4) * 2;
    shakeS = 1 + Math.sin(t * 3.0) * 0.006;
  }

  // Flash/pulsation lumineuse très discrète sur les scènes de tension.
  let flash = 1;
  if (shake) {
    const pulse = Math.sin(frame / 5) * 0.03 + 0.97;
    flash = pulse;
  }

  const totalScale = scale * shakeS * flash;
  const totalTx = panXpx + shakeTx;
  const totalTy = panYpx + shakeTy;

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
