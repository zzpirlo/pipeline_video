import fs from 'node:fs';

const sb = JSON.parse(fs.readFileSync('storyboard.json', 'utf-8'));

const DTI = (subject, setting, camera, mood, extra) => ({
  model: 'flux-3/klein-text-to-image',
  characters: [],
  prompt: `${subject}. ${setting}. ${extra ? extra + '. ' : ''}Bright warm daylight, harsh sunlit shadows, dusty atmosphere, bright midday sun, ${mood}, ${camera}. Dark semi-realistic painted graphic novel illustration, rich shadows, subtle film grain, anime cinematic style, 16:9. no text, no watermark, no typography, no speech bubbles, clean full-bleed illustration.`
});

const EDIT_D = (char, subject, setting, camera, mood, extra) => ({
  model: 'flux-3/klein-edit-image',
  characters: [`public/refs/${char}.png`],
  prompt: `Keep only the character face, hair, and clothing from the reference image; place ${subject} in ${setting} without carrying over skulls, candles, or ritual props from the reference. Dark semi-realistic painted graphic novel illustration, bright warm daylight, harsh sunlit shadows, dusty atmosphere, bright midday sun, ${mood}, ${camera}. Dark semi-realistic painted graphic novel illustration, rich shadows, subtle film grain, anime cinematic style, 16:9. no text, no watermark, no typography, no speech bubbles, clean full-bleed illustration.`
});

// Plans restants act10_017 à act10_025
const remaining = {
  'public/scenes/act10_017.png': DTI('A viewer being warned about the dangers of magic money', 'Pimpin market square in bright daylight', 'medium shot', 'somber cautionary mood', ''),
  'public/scenes/act10_018.png': DTI('Dark cautionary conclusion about magic money and its consequences', 'Pimpin market square in bright daylight', 'wide shot', 'somber cautionary mood', ''),
  'public/scenes/act10_019.png': DTI('Final moral lesson on blood money and demonic pacts', 'Pimpin market square in bright daylight', 'wide shot, symbolic', 'somber cautionary mood', ''),
  'public/scenes/act10_020.png': DTI('Viewers who are greedy for magic money', 'Pimpin market square in bright daylight', 'medium shot', 'somber cautionary mood', ''),
  'public/scenes/act10_021.png': DTI('Mangalou Prospère dried up in his bedroom as final warning', 'villa interior bedroom in bright daylight', 'wide shot, supernatural horror', 'terrifying supernatural mood', ''),
  'public/scenes/act10_022.png': DTI('Mangalou Prospère crucified vomiting banknotes as final image', 'villa interior bedroom in bright daylight', 'wide shot, supernatural horror', 'horrific supernatural mood', ''),
  'public/scenes/act10_023.png': DTI('Dark occult conclusion, fate of those who serve demons', 'villa interior bedroom in bright daylight', 'wide shot, symbolic', 'somber cautionary mood', ''),
  'public/scenes/act10_024.png': DTI('Final warning image, do not try magic money', 'Pimpin market square in bright daylight', 'medium shot', 'somber cautionary mood', ''),
  'public/scenes/act10_025.png': DTI('Final warning to viewers greedy for magic money', 'Pimpin market square in bright daylight', 'medium shot', 'somber cautionary mood', ''),
};

let updated = 0;
for (const plan of sb.plans) {
  if (remaining[plan.sceneFile]) {
    const p = remaining[plan.sceneFile];
    plan.model = p.model;
    plan.characters = p.characters;
    plan.input.prompt = p.prompt;
    plan.input.image_urls = p.characters;
    plan.input.enhance_prompt = false;
    updated++;
  }
}

fs.writeFileSync('storyboard.json', JSON.stringify(sb, null, 2));
console.log(`Correction des plans restants : ${updated} plans mis à jour`);
console.log(`Total Edit-image: ${sb.plans.filter(p => p.model === 'flux-3/klein-edit-image').length}`);
console.log(`Total Text-to-image: ${sb.plans.filter(p => p.model === 'flux-3/klein-text-to-image').length}`);

// Vérification finale : pas de français
let frenchCount = 0;
const frenchWords = ['scène', 'dramatique', "c'est", "l'argent", 'magiciens', 'sorcier', 'marché', 'vendeuse', 'boubou', 'majordome', 'nuit', 'journée'];
for (const p of sb.plans) {
  const prompt = p.input.prompt.toLowerCase();
  for (const w of frenchWords) {
    if (prompt.includes(w)) {
      frenchCount++;
      console.log('  FRANÇAIS: ' + p.sceneFile + ' -> [' + w + '] ' + p.input.prompt.substring(0, 80));
      break;
    }
  }
}
console.log(`Prompts contenant du français: ${frenchCount}`);

// Vérifier tous les prompts ont enhance_prompt=false et no text
let enhanceFalse = 0, noText = 0;
for (const p of sb.plans) {
  if (p.input.enhance_prompt === false) enhanceFalse++;
  if (p.input.prompt.includes('no text, no watermark, no typography, no speech bubbles, clean full-bleed illustration')) noText++;
}
console.log(`enhance_prompt=false: ${enhanceFalse}/237`);
console.log(`Contrainte no text: ${noText}/237`);

// Vérifier doublons consécutifs
let duplicates = 0;
for (let i = 1; i < sb.plans.length; i++) {
  if (sb.plans[i].input.prompt === sb.plans[i-1].input.prompt) duplicates++;
}
console.log(`Prompts consécutifs identiques: ${duplicates}`);
