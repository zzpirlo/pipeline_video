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

/** Calcule le mouvement de caméra d'un plan : alternance zoom-in / zoom-out / pan. */
function cameraMotion(planIndex: number) {
  const type = planIndex % 4;
  switch (type) {
    case 0: // zoom-in lent + pan droite
      return { zoomTo: 1.10, panX: [-20, 30], panY: [-15, 15] };
    case 1: // zoom-out + pan gauche
      return { zoomTo: 0.95, panX: [30, -20], panY: [-10, 20] };
    case 2: // zoom-in modéré + pan bas
      return { zoomTo: 1.08, panX: [-10, 10], panY: [-25, 25] };
    case 3: // zoom-out léger + pan haut
      return { zoomTo: 0.97, panX: [20, -30], panY: [15, -15] };
    default:
      return { zoomTo: 1.08, panX: [-20, 20], panY: [-20, 20] };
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

  // Ken Burns : easing fluide inOut, toujours clampé.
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

  // Tremblement de caméra dynamique (scènes surnaturelles / tension).
  let shakeTx = 0;
  let shakeTy = 0;
  let shakeS = 1;
  if (shake) {
    const t = frame / 6;
    shakeTx = Math.sin(t * 2.5) * 8 + Math.cos(t * 1.8) * 6;
    shakeTy = Math.cos(t * 2.1) * 7 + Math.sin(t * 2.9) * 5;
    shakeS = 1 + Math.sin(t * 3.3) * 0.012;
  }

  // Flash/pulsation lumineuse sur les scènes de tension (surnaturelles).
  let flash = 1;
  if (shake) {
    const pulse = Math.sin(frame / 4) * 0.06 + 0.94;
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
