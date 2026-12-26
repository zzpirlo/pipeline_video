import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.join('src', 'generated');
fs.mkdirSync(OUT_DIR, { recursive: true });

// ---------- 1. Plans depuis storyboard.json ----------
const sb = JSON.parse(fs.readFileSync('storyboard.json', 'utf-8'));
const plans: Array<{
  start: number;
  end: number;
  texte: string;
  acte: number;
  sceneIndex: number;
  sceneFile: string;
  model: string;
  characters: string[];
  input: any;
}> = sb.plans;

const plansContent = `// GENERATED AUTOMATICALLY by scripts/generate-data.ts — ne pas éditer manuellement.
// Données des plans issues de storyboard.json (statiques, pas de node:fs dans le bundle Remotion).

export interface PlanInput {
  prompt: string;
  aspect_ratio: string;
  resolution: string;
  output_format: string;
  num_images: number;
  enhance_prompt: boolean;
  image_urls?: string[];
}

export interface Plan {
  start: number;
  end: number;
  duree: number;
  texte: string;
  acte: number;
  sceneIndex: number;
  sceneFile: string;
  model: string;
  characters: string[];
  input: PlanInput;
  [key: string]: any;
}

export const PLANS: Plan[] = ${JSON.stringify(plans, null, 2)};

export function plansOfActe(acte: number): Array<Plan & { localStart: number; localEnd: number; durationSec: number }> {
  const ps = PLANS.filter((p) => p.acte === acte).sort((a, b) => a.start - b.start);
  const actStart = ps[0]?.start ?? 0;
  return ps.map((p) => ({
    ...p,
    localStart: p.start - actStart,
    localEnd: p.end - actStart,
    durationSec: p.end - p.start,
  }));
}

export function acteDuration(acte: number): number {
  const ps = plansOfActe(acte);
  if (ps.length === 0) return 0;
  return Math.max(...ps.map((p) => p.localEnd));
}

export function acteStartAbs(acte: number): number {
  const ps = plansOfActe(acte);
  if (ps.length === 0) return 0;
  return ps[0].start;
}
`;

fs.writeFileSync(path.join(OUT_DIR, 'plans-data.ts'), plansContent);
console.log(`Écrit src/generated/plans-data.ts (${plans.length} plans)`);

// ---------- 2. Sous-titres depuis subtitles.srt ----------
const srtRaw = fs.readFileSync('public/subtitles.srt', 'utf-8');
const blocks = srtRaw.split(/\n\s*\n/);
const subs: Array<{ index: number; start: number; end: number; text: string }> = [];
let index = 0;
for (const block of blocks) {
  const lines = block.trim().split('\n');
  if (lines.length < 3) continue;
  const [, timeLine, ...textLines] = lines;
  const [startStr, endStr] = timeLine.split(' --> ');
  const parseTime = (ts: string): number => {
    const [h, m, rest] = ts.split(':');
    const [s, ms] = rest.split(',');
    return Number(h) * 3600 + Number(m) * 60 + Number(s) + Number(ms) / 1000;
  };
  subs.push({
    index: ++index,
    start: parseTime(startStr.trim()),
    end: parseTime(endStr.trim()),
    text: textLines.join(' ').trim(),
  });
}

const subsContent = `// GENERATED AUTOMATICALLY by scripts/generate-data.ts — ne pas éditer manuellement.
// Sous-titres issus de public/subtitles.srt (statiques, pas de node:fs dans le bundle Remotion).

export interface SubtitleEntry {
  index: number;
  start: number;
  end: number;
  text: string;
}

export const SUBTITLES: SubtitleEntry[] = ${JSON.stringify(subs, null, 2)};
`;

fs.writeFileSync(path.join(OUT_DIR, 'subtitles-data.ts'), subsContent);
console.log(`Écrit src/generated/subtitles-data.ts (${subs.length} entrées)`);

console.log('Terminé.');
