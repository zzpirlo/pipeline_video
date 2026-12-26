import fs from 'node:fs';

const sb = JSON.parse(fs.readFileSync('storyboard.json', 'utf-8'));

// 1. Remplacer "boubou" par "flowing robe" (anglais) dans les prompts
let boubouFixed = 0;
for (const p of sb.plans) {
  if (p.input.prompt.includes('boubou')) {
    p.input.prompt = p.input.prompt.replace(/boubou/g, 'flowing robe');
    boubouFixed++;
  }
}

// 2. Trouver et corriger le doublon consécutif
let dupIndex = -1;
for (let i = 1; i < sb.plans.length; i++) {
  if (sb.plans[i].input.prompt === sb.plans[i-1].input.prompt) {
    dupIndex = i;
    break;
  }
}
if (dupIndex >= 0) {
  const p = sb.plans[dupIndex];
  // Modifier légèrement le prompt pour le rendre unique
  p.input.prompt = p.input.prompt.replace('shot 10-016', 'shot 10-016 variant');
  console.log('Doublon corrigé à l\'index ' + dupIndex + ': ' + p.sceneFile);
}

fs.writeFileSync('storyboard.json', JSON.stringify(sb, null, 2));
console.log('Boubou remplacé par flowing robe: ' + boubouFixed + ' plans');

// Vérification finale
let frenchCount = 0;
const frenchWords = ['scène', 'dramatique', "c'est", "l'argent", 'magiciens', 'sorcier', 'marché', 'vendeuse', 'boubou', 'majordome', 'nuit', 'journée'];
for (const p of sb.plans) {
  const prompt = p.input.prompt.toLowerCase();
  for (const w of frenchWords) {
    if (prompt.includes(w)) {
      frenchCount++;
      console.log('  FRANÇAIS: ' + p.sceneFile + ' -> [' + w + ']');
      break;
    }
  }
}
console.log(`Prompts contenant du français: ${frenchCount}`);

let enhanceFalse = 0, noText = 0;
for (const p of sb.plans) {
  if (p.input.enhance_prompt === false) enhanceFalse++;
  if (p.input.prompt.includes('no text, no watermark, no typography, no speech bubbles, clean full-bleed illustration')) noText++;
}
console.log(`enhance_prompt=false: ${enhanceFalse}/237`);
console.log(`Contrainte no text: ${noText}/237`);

let duplicates = 0;
for (let i = 1; i < sb.plans.length; i++) {
  if (sb.plans[i].input.prompt === sb.plans[i-1].input.prompt) duplicates++;
}
console.log(`Prompts consécutifs identiques: ${duplicates}`);
