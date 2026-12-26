import { Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { theme, isSupernatural } from "../theme";
import { KenBurnsImage } from "./KenBurnsImage";
import { SubtitleOverlay } from "./SubtitleOverlay";
import type { Plan } from "../lib/plans";

/** Nombre de frames de crossfade entre deux plans consécutifs. */
const CROSSFADE_FRAMES = 12;

/** Affiche un seul plan (image + Ken Burns + shake optionnel) pendant sa fenêtre. */
const PlanItem: React.FC<{
  plan: Plan & { localStart: number; localEnd: number; durationSec: number };
  planIndex: number;
}> = ({ plan, planIndex }) => {
  const frame = useCurrentFrame(); // frame LOCAL du Sequence (0 à duration-1)
  const { fps } = useVideoConfig();

  const planDuration = Math.round(plan.durationSec * fps);

  // frame est déjà 0-based dans le plan grâce au Sequence parent (from={fromFrame}).
  const planFrame = frame;

  // Hors fenêtre élargie (avec marge pour le crossfade) : rien n'affiche.
  if (planFrame < -CROSSFADE_FRAMES || planFrame >= planDuration + CROSSFADE_FRAMES) {
    return null;
  }

  // Opacité pour le crossfade d'entrée/sortie (12 frames).
  let opacity = 1;
  if (planFrame < CROSSFADE_FRAMES) {
    // Entrée en douceur (fondu enchaîné).
    opacity = planFrame / CROSSFADE_FRAMES;
  } else if (planFrame >= planDuration - CROSSFADE_FRAMES) {
    // Sortie en douceur.
    opacity = (planDuration - planFrame) / CROSSFADE_FRAMES;
  }

  const shake = isSupernatural(plan.texte);

  // Le chemin de l'image doit être relatif à public/ pour staticFile().
  let src = plan.sceneFile;
  if (src.startsWith("public/")) {
    src = src.slice("public/".length);
  }

  return (
    <div
      style={{
        position: "absolute",
        width: "100%",
        height: "100%",
        opacity,
        pointerEvents: "none",
      }}
    >
      <KenBurnsImage
        src={src}
        durationSec={plan.durationSec}
        shake={shake}
        planIndex={planIndex}
      />
    </div>
  );
};

/** Une composition d'acte : enchaînement des plans, sous-titres calés sur le temps absolu. */
export const Acte: React.FC<{
  /** Numéro de l'acte (1..10). */
  acte: number;
  /** Temps de début absolu de l'acte (secondes) — pour caler les sous-titres. */
  actStartSec: number;
  /** Durée de l'acte en secondes. */
  actDurationSec: number;
  /** Plans de cet acte (temps locaux, en secondes). */
  plans: Array<Plan & { localStart: number; localEnd: number; durationSec: number }>;
}> = ({ acte, actStartSec, actDurationSec, plans }) => {
  const { fps } = useVideoConfig();

  return (
    <>
      {/* Plans enchaînés : chaque plan est une Sequence avec sa propre fenêtre de frames.
          from et durationInFrames sont calculés en frames (24 fps) et relatifs au début de l'acte.
          Le frame vu par PlanItem est déjà local au plan (0-based grâce à Sequence). */}
      {plans.map((plan, planIndex) => {
        const from = Math.round(plan.localStart * fps);
        const duration = Math.max(1, Math.round((plan.localEnd - plan.localStart) * fps));
        return (
          <Sequence
            key={plan.sceneFile}
            from={from}
            durationInFrames={duration}
          >
            <PlanItem plan={plan} planIndex={planIndex} />
          </Sequence>
        );
      })}

      {/* Color grade overlay (au-dessus des plans, sous le grain) — étalonnage dramatique occulte. */}
      <div style={{ position: "absolute", width: "100%", height: "100%", pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            backgroundColor: theme.colors.hero,
            mixBlendMode: "soft-light",
            opacity: 0.16,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.10), transparent 28%, transparent 72%, rgba(0,0,0,0.22))",
          }}
        />
      </div>

      {/* Vignette cinéma sombre (sous les sous-titres). */}
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          background: "radial-gradient(ellipse at center, transparent 56%, rgba(0,0,0,0.28) 100%)",
        }}
      />

      {/* Sous-titres de cet acte, calés sur le temps absolu (actStartSec + frame local de l'acte).
          Rendu en dernier avec zIndex élevé pour être au-dessus de tout le reste. */}
      <SubtitleOverlay actStartSec={actStartSec} actDurationSec={actDurationSec} />
    </>
  );
};

Acte.displayName = `Acte`;
