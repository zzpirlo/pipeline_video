import type { FC } from "react";
import { Sequence, Audio, useVideoConfig } from "remotion";
import { staticFile } from "remotion";
import { Acte } from "./components/Acte";
import { plansOfActe, acteDuration, acteStartAbs } from "./lib/plans";
import { theme } from "./theme";

const FPS = theme.fps;
const WIDTH = theme.width;
const HEIGHT = theme.height;

/**
 * Composant de scène pur pour un acte donné (sans wrapper <Composition>).
 * Utilisé à la fois dans Final (via <Sequence>) et enveloppé dans <Composition>
 * par Root.tsx pour le rendu individuel CLI.
 */
function makeActeScene(acte: number): FC {
  const plans = plansOfActe(acte);
  const durationSec = acteDuration(acte);
  const startSec = acteStartAbs(acte);

  const Scene: FC = () => {
    const durationInFrames = Math.ceil(durationSec * FPS);
    return (
      <Acte
        acte={acte}
        actStartSec={startSec}
        actDurationSec={durationSec}
        plans={plans}
      />
    );
  };
  Scene.displayName = `ActeScene${String(acte).padStart(2, "0")}`;
  return Scene;
}

/** Tous les actes (1..10) avec leurs composants de scène et durées. */
export const ACTES: Array<{
  acte: number;
  id: string;
  durationSec: number;
  startSec: number;
  Scene: FC;
}> = (() => {
  const out: Array<{
    acte: number;
    id: string;
    durationSec: number;
    startSec: number;
    Scene: FC;
  }> = [];
  for (let a = 1; a <= 10; a++) {
    const Scene = makeActeScene(a);
    const durationSec = acteDuration(a);
    const startSec = acteStartAbs(a);
    out.push({
      acte: a,
      id: `Act${String(a).padStart(2, "0")}`,
      durationSec,
      startSec,
      Scene,
    });
  }
  return out;
})();

/** Durée en frames pour le rendu individuel de l'acte N. */
export function acteFrameCount(acte: number): number {
  const entry = ACTES.find((e) => e.acte === acte);
  if (!entry) throw new Error(`Acte ${acte} introuvable`);
  return Math.ceil(entry.durationSec * FPS);
}

/**
 * Composition maître "Final" : enchaîne Act01 → Act10 sans coupure,
 * avec la piste audio continue (audio.wav) en fond.
 * Utilise les composants de scène purs (pas de <Composition> imbriqué).
 */
export const Final: FC = () => {
  const { fps } = useVideoConfig();
  const totalSec = ACTES.reduce((a, e) => a + e.durationSec, 0);
  const totalFrames = Math.ceil(totalSec * fps);

  let offsetSec = 0;
  return (
    <>
      {/* Piste audio continue sur toute la vidéo. */}
      <Audio src={staticFile("audio.wav")} />

      {ACTES.map((entry) => {
        const from = Math.floor(offsetSec * fps);
        const duration = Math.ceil(entry.durationSec * fps);
        offsetSec += entry.durationSec;
        return (
          <Sequence
            key={entry.id}
            from={from}
            durationInFrames={Math.max(1, duration)}
          >
            <entry.Scene />
          </Sequence>
        );
      })}
    </>
  );
};
Final.displayName = "Final";

/** Durée totale de la vidéo en secondes. */
export const TOTAL_DURATION_SEC = ACTES.reduce((a, e) => a + e.durationSec, 0);

/** Nombre total de frames à 24fps. */
export const TOTAL_FRAMES = Math.ceil(TOTAL_DURATION_SEC * FPS);
