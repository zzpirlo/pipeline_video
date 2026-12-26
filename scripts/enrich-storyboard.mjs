import fs from 'node:fs';

const STORYBOARD_PATH = 'storyboard.json';
const OUT_PATH = 'storyboard.json';

const sb = JSON.parse(fs.readFileSync(STORYBOARD_PATH, 'utf-8'));

// --- Détection des personnages présents dans un texte ---
const CHAR_KEYWORDS = {
  mangalou: ['mangalou', 'prospère', 'prosper', 'homme d\'affaires', 'businessman', 'salon', 'villa', 'mercedes', 'voiture', 'revue occulte', 'portefeuille', 'mallette', 'pacte', '300 millions'],
  mage: ['mage', 'dombala', 'balé', 'balabalé', 'sorcier', 'indien', 'bombay', 'pendules', 'huiles', 'oeufs', 'maître', 'maison de magie'],
  aicha: ['aïcha', 'aicha', 'vendeuse', 'mandarines', 'petite', 'fille', 'marché', 'panier'],
  idriss: ['idriss', 'géant', 'costaud', 'boubou', 'commerçants', 'chef', 'gros'],
  libertine: ['libertine', 'femme', 'madame', 'pleure', 'larmes', 'terrorisé', 'terrifiée', 'épouse'],
  victor: ['victor', 'majordome', 'domestique', 'déjeuner', 'saucisses', 'café', 'uniforme'],
};

const REF_FILES = {
  mangalou: 'public/refs/mangalou.png',
  mage: 'public/refs/mage.png',
  aicha: 'public/refs/aicha.png',
  idriss: 'public/refs/idriss.png',
  libertine: 'public/refs/libertine.png',
  victor: 'public/refs/victor.png',
};

const NEGATIVE = 'no text, no watermark, no typography, no speech bubbles, clean full-bleed illustration';

function detectCharacters(text) {
  const t = text.toLowerCase();
  const found = [];
  for (const [name, kws] of Object.entries(CHAR_KEYWORDS)) {
    for (const kw of kws) {
      if (t.includes(kw.toLowerCase())) {
        found.push(name);
        break;
      }
    }
  }
  return found;
}

function sceneSetting(text) {
  const t = text.toLowerCase();
  if (t.includes('salon') || t.includes('villa') || t.includes('chambre')) return 'sombre intérieur de villa';
  if (t.includes('marché') || t.includes('place du marché') || t.includes('rue')) return 'place du marché nocturne de Bangos';
  if (t.includes('nuit') || t.includes('ciel') || t.includes('lune') || t.includes('étoiles')) return 'nuit noire occulte sous un ciel chargé de nuages';
  if (t.includes('chambre')) return 'chambre obscure';
  if (t.includes('obscurité') || t.includes('sombre') || t.includes('ténèbres')) return 'obscurité profonde';
  if (t.includes('bombay') || t.includes('indes')) return 'pièce enfumée à Bombay';
  return 'scène dramatique';
}

let counterByActe = {};
for (let a = 1; a <= sb.nbActes; a++) counterByActe[a] = 0;

for (const plan of sb.plans) {
  const chars = detectCharacters(plan.texte);
  counterByActe[plan.acte]++;
  const seq = String(counterByActe[plan.acte]).padStart(3, '0');
  plan.sceneFile = `public/scenes/act${String(plan.acte).padStart(2, '0')}_${seq}.png`;

  if (chars.length > 0) {
    // Plan avec personnage(s) -> edit-image
    plan.model = 'flux-3/klein-edit-image';
    plan.characters = chars.map((c) => REF_FILES[c]);
    const refNames = chars.map((c) => c).join(', ');
    const setting = sceneSetting(plan.texte);
    plan.prompt =
      `Keep only the character's face, hair, and clothing from the reference image; completely replace the background with ${setting} without carrying over skulls, candles, or ritual props from the reference. Dark semi-realistic painted graphic novel illustration, dramatic chiaroscuro lighting, rich shadows, subtle film grain, cinematic composition, anime style. ${NEGATIVE}.`;
    plan.input = {
      prompt: plan.prompt,
      aspect_ratio: '16:9',
      resolution: '2K',
      output_format: 'png',
      num_images: 1,
      enhance_prompt: true,
    };
  } else {
    // Plan sans personnage -> text-to-image
    plan.model = 'flux-3/klein-text-to-image';
    plan.characters = [];
    const setting = sceneSetting(plan.texte);
    plan.prompt =
      `dark semi-realistic painted graphic novel illustration, ${setting}, dramatic chiaroscuro lighting, rich shadows, subtle film grain, cinematic composition, anime style, occult thriller atmosphere. ${NEGATIVE}.`;
    plan.input = {
      prompt: plan.prompt,
      aspect_ratio: '16:9',
      resolution: '2K',
      output_format: 'png',
      num_images: 1,
      enhance_prompt: true,
    };
  }
}

sb.nbPlansWithCharacters = sb.plans.filter((p) => p.model === 'flux-3/klein-edit-image').length;
sb.nbPlansTextToImage = sb.plans.filter((p) => p.model === 'flux-3/klein-text-to-image').length;
sb.resolution = '2K';
sb.pricePerImage2k = 0.0125;
sb.totalPrice2k = sb.nbPlans * sb.pricePerImage2k;

fs.writeFileSync(OUT_PATH, JSON.stringify(sb, null, 2));

console.log(`Total plans: ${sb.nbPlans}`);
console.log(`Avec personnages (edit-image): ${sb.nbPlansWithCharacters}`);
console.log(`Sans personnage (text-to-image): ${sb.nbPlansTextToImage}`);
console.log(`Résolution: 2K`);
console.log(`Devis 2K: ${sb.nbPlans} × $0.0125 = $${sb.totalPrice2k.toFixed(4)}`);
console.log(`Fichiers de sortie: public/scenes/actXX_YYY.png`);
for (let a = 1; a <= sb.nbActes; a++) {
  const n = sb.plans.filter((p) => p.acte === a).length;
  console.log(`  Acte ${a}: ${n} plans`);
}
