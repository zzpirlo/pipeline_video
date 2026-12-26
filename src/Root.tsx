import { Composition } from "remotion";
import { Final, ACTES, acteFrameCount } from "./compositions";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Composition maître : rend finale → out/mangalou-prospere-final.mp4 */}
      <Composition
        id="Final"
        component={Final}
        durationInFrames={2359 * 24 + 10} // ≈ 2359.4s à 24fps
        fps={24}
        width={1920}
        height={1080}
      />

      {/* Compositions individuelles (rendables une par une via CLI). */}
      {ACTES.map((e) => (
        <Composition
          key={e.id}
          id={e.id}
          component={e.Scene}
          durationInFrames={acteFrameCount(e.acte)}
          fps={24}
          width={1920}
          height={1080}
        />
      ))}
    </>
  );
};
