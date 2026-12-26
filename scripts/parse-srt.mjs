import fs from 'node:fs';

const SRT_PATH = 'public/subtitles.srt';
const OUT_PATH = 'storyboard.json';
const NB_ACTES = 10;

const timeToSeconds = (t) => {
  const [h, m, s] = t.split(':');
  const [sec, ms = '000'] = s.split(',');
  return Number(h) * 3600 + Number(m) * 60 + Number(sec) + Number(ms) / 1000;
};

const cleanText = (text) => {
  // Retire les balises [SILENCE - Xs] pour l'affichage des sous-titres
  let cleaned = text.replace(/\[SILENCE[^\]]*\]/gi, '').trim();
  // Retire la mention finale Radio-Canada si présente
  cleaned = cleaned.replace(/Radio.?Canada/gi, '').trim();
  // Collapse whitespace
  cleaned = cleaned.replace(/\s+/g, ' ').trim();
  return cleaned;
};

const detectSilence = (text) => {
  return /\[SILENCE\s*-\s*\d+s\]/gi.test(text);
};

const raw = fs.readFileSync(SRT_PATH, 'utf-8');
const blocks = raw.split(/\n\s*\n/).filter((b) => b.trim());

const entries = [];
for (const block of blocks) {
  const lines = block.split('\n').filter((l) => l.trim());
  if (lines.length < 3) continue;
  const timecodeLine = lines[1];
  const m = timecodeLine.match(/(\d{2}:\d{2}:\d{2},\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2},\d{3})/);
  if (!m) continue;
  const start = timeToSeconds(m[1]);
  const end = timeToSeconds(m[2]);
  const text = lines.slice(2).join(' ');
  const hasSilence = detectSilence(text);
  entries.push({
    index: Number(lines[0]),
    start,
    end,
    text,
    cleanText: cleanText(text),
    hasSilence,
  });
}

const TOTAL = entries[entries.length - 1].end;

// --- Étape 1 : regrouper en scènes (gap > 2s entre fin et début = nouvelle scène) ---
const scenes = [];
let current = [entries[0]];
for (let i = 1; i < entries.length; i++) {
  const prev = entries[i - 1];
  const curr = entries[i];
  if (curr.start - prev.end > 2) {
    scenes.push(current);
    current = [curr];
  } else {
    current.push(curr);
  }
}
scenes.push(current);

// --- Étape 2 : bornes de chaque scène ---
const sceneBounds = scenes.map((scene) => ({
  start: scene[0].start,
  end: scene[scene.length - 1].end,
  nbEntries: scene.length,
  hasSilence: scene.some((e) => e.hasSilence),
}));

// --- Étape 3 : points de coupure narratifs (start de chaque scène > 0) ---
const cutPoints = [];
for (const sb of sceneBounds) {
  if (sb.start > 0) cutPoints.push(sb.start);
}
// Ajouter les points [SILENCE] s'ils existent
for (const e of entries) {
  if (e.hasSilence) {
    const m = e.text.match(/\[SILENCE\s*-\s*(\d+)s\]/i);
    if (m) {
      cutPoints.push(e.start + Number(m[1]));
    }
  }
}
cutPoints.sort((a, b) => a - b);

// --- Étape 4 : répartir en 10 actes, frontières sur de vraies transitions narratives ---
const cibleParActe = TOTAL / NB_ACTES;
const minDureeActe = cibleParActe / 2; // un acte ne peut pas faire moins de la moitié de la cible

const actBoundaries = [0];
let prevBoundary = 0;

for (let i = 1; i < NB_ACTES; i++) {
  const cible = TOTAL * i / NB_ACTES;

  // Trouver le cut le plus proche de cible, mais > prevBoundary + minDureeActe
  let bestCut = null;
  let bestDist = Infinity;
  for (const cut of cutPoints) {
    if (cut <= prevBoundary + minDureeActe) continue; // acte trop court
    if (cut >= TOTAL - minDureeActe) continue; // garde de la place pour les actes suivants
    const dist = Math.abs(cut - cible);
    if (dist < bestDist) {
      bestDist = dist;
      bestCut = cut;
    }
  }

  let boundary;
  if (bestCut !== null) {
    boundary = bestCut;
  } else {
    // Aucun cut narratif trouvé dans la fenêtre, on prend la cible théorique
    boundary = Math.max(cible, prevBoundary + minDureeActe);
  }

  actBoundaries.push(boundary);
  prevBoundary = boundary;
}
actBoundaries.push(TOTAL);

// Construire les actes
const actes = [];
for (let a = 0; a < NB_ACTES; a++) {
  actes.push({
    acte: a + 1,
    start: actBoundaries[a],
    end: actBoundaries[a + 1],
  });
}

// --- Étape 5 : générer les plans (1 plan toutes les ~10s, dans 8-12s) ---
const plans = [];

for (let s = 0; s < scenes.length; s++) {
  const scene = scenes[s];
  const sceneStart = scene[0].start;
  const sceneEnd = scene[scene.length - 1].end;

  // Déterminer l'acte auquel appartient cette scène (par son start)
  let acte = 1;
  for (let a = 1; a <= NB_ACTES; a++) {
    if (sceneStart >= actes[a - 1].start && sceneStart < actes[a - 1].end) {
      acte = a;
      break;
    }
  }
  // Sécurité : dernière scène
  if (sceneStart >= actes[NB_ACTES - 1].start) {
    acte = NB_ACTES;
  }

  let t = sceneStart;
  while (t < sceneEnd) {
    const planEnd = Math.min(t + 10, sceneEnd);
    const texts = entries
      .filter((e) => e.start < planEnd && e.end > t)
      .map((e) => e.cleanText)
      .filter(Boolean);
    plans.push({
      start: t,
      end: planEnd,
      duree: Math.round((planEnd - t) * 100) / 100,
      texte: texts.join(' ') || '(sans dialogue)',
      acte,
      sceneIndex: s,
      hasSilence: entries.some((e) => e.start < planEnd && e.end > t && e.hasSilence),
    });
    t = planEnd;
  }
}

const storyboard = {
  version: 2,
  source: SRT_PATH,
  totalSeconds: TOTAL,
  nbActes: NB_ACTES,
  nbScenes: scenes.length,
  nbPlans: plans.length,
  style: 'anime cinématographique sombre et réaliste — thriller africain/occulte, éclairage dramatique, grain film',
  actes,
  plans,
};

fs.writeFileSync(OUT_PATH, JSON.stringify(storyboard, null, 2));

console.log(`Total: ${TOTAL.toFixed(1)} s (~${(TOTAL / 60).toFixed(1)} min)`);
console.log(`Entrées SRT: ${entries.length}`);
console.log(`Scènes narratives: ${scenes.length}`);
console.log(`Plans générés: ${plans.length}`);
console.log(`Actes: ${NB_ACTES} (frontières alignées sur les vraies scènes)`);
for (const a of actes) {
  const plansActe = plans.filter((p) => p.acte === a.acte);
  console.log(
    `  Acte ${a.acte}: ${a.start.toFixed(0)}s–${a.end.toFixed(0)}s (${(a.end - a.start).toFixed(0)}s), ${plansActe.length} plans`
  );
}
