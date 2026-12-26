import fs from 'node:fs';

const sb = JSON.parse(fs.readFileSync('storyboard.json', 'utf-8'));

// Différencier act03_005 de act03_004
for (const p of sb.plans) {
  if (p.sceneFile === 'public/scenes/act03_005.png') {
    p.input.prompt = p.input.prompt.replace(
      'Mangalou Prospère wondering if the mage could give more',
      'Mangalou Prospère hoping the mage Dombala could give him much more than a few bills'
    );
    console.log('act03_005 mis à jour');
  }
}

fs.writeFileSync('storyboard.json', JSON.stringify(sb, null, 2));

// Vérification finale
let duplicates = 0;
for (let i = 1; i < sb.plans.length; i++) {
  if (sb.plans[i].input.prompt === sb.plans[i-1].input.prompt) duplicates++;
}
console.log(`Prompts consécutifs identiques: ${duplicates}`);

let frenchCount = 0;
const frenchWords = ['scène', 'dramatique', "c'est", "l'argent", 'magiciens', 'sorcier', 'marché', 'vendeuse', 'boubou', 'majordome', 'nuit', 'journée'];
for (const p of sb.plans) {
  const prompt = p.input.prompt.toLowerCase();
  for (const w of frenchWords) {
    if (prompt.includes(w)) { frenchCount++; break; }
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

const editCount = sb.plans.filter(p => p.model === 'flux-3/klein-edit-image').length;
const t2iCount = sb.plans.filter(p => p.model === 'flux-3/klein-text-to-image').length;
console.log(`Edit-image: ${editCount}, Text-to-image: ${t2iCount}, Total: ${sb.plans.length}`);
