import fs from 'node:fs';

const sb = JSON.parse(fs.readFileSync('storyboard.json', 'utf-8'));

// ============================================================
// PASSE 3 : Actes 8 à 10 - Prompts cinématographiques manuels
// Tout en Jour (act06_010+)
// ============================================================

const P = {};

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

// === ACTE 8 : Jour (1624-1894s), act08_001 à act08_027 ===
// Les commerçants entrent, trouvent Mangalou desséché dans sa chambre
P['public/scenes/act08_001.png'] = EDIT_D('libertine', 'Libertine Mangalou face in tears and terrorized', 'villa entrance in bright daylight', 'medium close-up', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_002.png'] = EDIT_D('libertine', 'Libertine Mangalou asked if her husband is there', 'villa entrance in bright daylight', 'medium close-up', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_003.png'] = EDIT_D('libertine', 'Libertine Mangalou troubled and crying', 'villa entrance in bright daylight', 'medium close-up', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_004.png'] = EDIT_D('libertine', 'Libertine Mangalou knowing something', 'villa entrance in bright daylight', 'medium close-up', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_005.png'] = DTI('Merchants noticing Libertine knows something', 'villa entrance in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_006.png'] = DTI('Merchants saying Libertine knows things', 'villa entrance in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_007.png'] = DTI('Merchants calling it sorcery', 'villa entrance in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_008.png'] = DTI('Merchants asking Libertine where her husband is', 'villa entrance in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_009.png'] = EDIT_D('libertine', 'Libertine Mangalou saying her husband is in the bedroom', 'villa interior in bright daylight', 'medium close-up', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_010.png'] = DTI('Merchants deciding to enter the bedroom', 'villa interior in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_011.png'] = DTI('40 merchants entering Mangalou villa from the old truck', 'villa interior in bright daylight', 'wide shot, crowd entering', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_012.png'] = DTI('Libertine opening the door and crying when told about her husband', 'villa entrance in bright daylight', 'medium close-up', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_013.png'] = EDIT_D('libertine', 'Libertine Mangalou indicating the bedroom', 'villa interior in bright daylight', 'medium close-up', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_014.png'] = DTI('All merchants even Idriss afraid of sorcery', 'villa interior in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_015.png'] = EDIT_D('idriss', 'Idriss giant tall muscular chief in bright grand boubou afraid', 'villa interior in bright daylight', 'low angle, tall man', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_016.png'] = DTI('Merchants making Idriss go first behind him', 'villa interior in bright daylight', 'medium shot, crowd behind Idriss', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_017.png'] = EDIT_D('idriss', 'Idriss trembling pushing the bedroom door', 'villa interior bedroom door in bright daylight', 'medium shot, tall man at door', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_018.png'] = DTI('All merchants behind Idriss seeing the spectacle', 'villa interior bedroom in bright daylight', 'wide shot, crowd behind Idriss', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_019.png'] = DTI('Merchants asking Idriss what he sees', 'villa interior bedroom in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_020.png'] = DTI('Idriss asking to wait first', 'villa interior bedroom door in bright daylight', 'medium shot, tall man', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_021.png'] = DTI('Merchants asking Idriss to open the door', 'villa interior bedroom door in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_022.png'] = DTI('Door creaking sinisterly', 'villa interior bedroom door in bright daylight', 'close-up shot, door creaking', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_023.png'] = DTI('The house not being good', 'villa interior in bright daylight', 'medium shot', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_024.png'] = DTI('Merchants asking if he is in the bedroom', 'villa interior bedroom door in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act08_025.png'] = DTI('Merchants shocked seeing Mangalou dried up crucified in air vomiting banknotes', 'villa interior bedroom in bright daylight', 'wide shot, supernatural horror', 'terrifying supernatural mood', '');
P['public/scenes/act08_026.png'] = DTI('Mangalou dried up vomiting banknotes crucified floating in air', 'villa interior bedroom in bright daylight', 'wide shot, supernatural horror', 'terrifying supernatural mood', '');
P['public/scenes/act08_027.png'] = DTI('Merchants saying this is what should have happened to Aïcha', 'villa interior bedroom in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');

// === ACTE 9 : Jour (1894-2120s), act09_001 à act09_025 ===
// Les commerçants partent, moralité sur l'argent magique
P['public/scenes/act09_001.png'] = DTI('Merchants saying they can do nothing for him', 'villa interior bedroom in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act09_002.png'] = DTI('Merchants deciding to leave', 'villa interior bedroom in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act09_003.png'] = DTI('Merchants leaving the bedroom', 'villa interior bedroom in bright daylight', 'medium shot, crowd leaving', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act09_004.png'] = DTI('Merchants saying Mangalou deserved it', 'villa interior bedroom in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act09_005.png'] = DTI('Merchants saying he looked for this', 'villa interior bedroom in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act09_006.png'] = DTI('Merchants saying he dies like this', 'villa interior bedroom in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act09_007.png'] = DTI('Merchants saying that is it', 'villa interior bedroom in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act09_008.png'] = DTI('Thus perish those who want to play with magic money', 'villa interior bedroom in bright daylight', 'wide shot, symbolic', 'somber cautionary mood', '');
P['public/scenes/act09_009.png'] = DTI('Looking at Mangalou now', 'villa interior bedroom in bright daylight', 'medium shot', 'somber cautionary mood', '');
P['public/scenes/act09_010.png'] = DTI('Mangalou Prospère crucified in the air', 'villa interior bedroom in bright daylight', 'wide shot, supernatural horror', 'terrifying supernatural mood', '');
P['public/scenes/act09_011.png'] = DTI('Strange force lifting him in the air arms spread', 'villa interior bedroom in bright daylight', 'wide shot, supernatural horror', 'terrifying supernatural mood', '');
P['public/scenes/act09_012.png'] = DTI('Mangalou drying up and vomiting money', 'villa interior bedroom in bright daylight', 'medium shot, supernatural horror', 'horrific supernatural mood', '');
P['public/scenes/act09_013.png'] = DTI('All this because he wanted black magic to get 300 million dollars', 'villa interior bedroom in bright daylight', 'medium shot', 'somber cautionary mood', '');
P['public/scenes/act09_014.png'] = DTI('He failed', 'villa interior bedroom in bright daylight', 'medium shot', 'somber cautionary mood', '');
P['public/scenes/act09_015.png'] = DTI('Mangalou Prospère made a pact with a house from the Indies', 'villa interior bedroom in bright daylight', 'wide shot, symbolic', 'somber cautionary mood', '');
P['public/scenes/act09_016.png'] = DTI('The house of the mage Dombala Male', 'villa interior bedroom in bright daylight', 'wide shot, symbolic', 'somber cautionary mood', '');
P['public/scenes/act09_017.png'] = DTI('The mage sending him a cursed mobile phone', 'villa interior bedroom in bright daylight', 'medium shot', 'somber cautionary mood', '');
P['public/scenes/act09_018.png'] = DTI('He had to throw the phone on the ground in public', 'villa interior bedroom in bright daylight', 'medium shot', 'somber cautionary mood', '');
P['public/scenes/act09_019.png'] = DTI('And force someone to pick it up', 'villa interior bedroom in bright daylight', 'medium shot', 'somber cautionary mood', '');
P['public/scenes/act09_020.png'] = DTI('If someone picked it up they would be transferred to his room', 'villa interior bedroom in bright daylight', 'medium shot', 'somber cautionary mood', '');
P['public/scenes/act09_021.png'] = DTI('Their life and blood would serve the demon to transfer 300 million', 'villa interior bedroom in bright daylight', 'medium shot', 'somber cautionary mood', '')
P['public/scenes/act09_022.png'] = DTI('The victim had to vomit the money', 'villa interior bedroom in bright daylight', 'medium shot', 'horrific supernatural mood', '')
P['public/scenes/act09_023.png'] = DTI('But guardian angels sometimes watch over', 'villa interior bedroom in bright daylight', 'medium shot', 'somber cautionary mood', '')
P['public/scenes/act09_024.png'] = DTI('The little Aïcha the small merchant did not pick up the phone', 'Pimpin market square in bright daylight', 'medium shot, young girl character', 'somber cautionary mood', '')
P['public/scenes/act09_025.png'] = DTI('And the merchants saw what happened', 'Pimpin market square in bright daylight', 'medium shot, crowd', 'somber cautionary mood', '');

// === ACTE 10 : Jour (2120-2359s), act10_001 à act10_025 ===
// Conclusion finale, avertissement sur l'argent magique
P['public/scenes/act10_001.png'] = DTI('Mangalou Prospère had to pick up his own cursed phone himself', 'Pimpin market square in bright daylight', 'medium shot', 'harsh exposed pitiless daylight mood', '')
P['public/scenes/act10_002.png'] = DTI('Looking at him now suspended in the air', 'villa interior bedroom in bright daylight', 'wide shot, supernatural horror', 'terrifying supernatural mood', '')
P['public/scenes/act10_003.png'] = DTI('Mangalou Prospère dried up and vomiting money', 'villa interior bedroom in bright daylight', 'medium shot, supernatural horror', 'horrific supernatural mood', '')
P['public/scenes/act10_004.png'] = DTI('Often those who make pacts with demons', 'villa interior bedroom in bright daylight', 'wide shot, symbolic', 'somber cautionary mood', '')
P['public/scenes/act10_005.png'] = DTI('And the sorcerer magicians who serve them', 'villa interior bedroom in bright daylight', 'wide shot, symbolic', 'somber cautionary mood', '')
P['public/scenes/act10_006.png'] = DTI('End up being the prey of evil forces themselves', 'villa interior bedroom in bright daylight', 'wide shot, symbolic', 'somber cautionary mood', '')
P['public/scenes/act10_007.png'] = DTI('Mangalou Prospère died for wanting magic money', 'villa interior bedroom in bright daylight', 'wide shot, supernatural horror', 'horrific supernatural mood', '')
P['public/scenes/act10_008.png'] = DTI('And above all for accepting to sacrifice an innocent', 'villa interior bedroom in bright daylight', 'medium shot', 'somber cautionary mood', '')
P['public/scenes/act10_009.png'] = EDIT_D('aicha', 'Aïcha young orange seller with basket of mandarines', 'Pimpin market square in bright daylight', 'medium shot', 'somber cautionary mood', '')
P['public/scenes/act10_010.png'] = DTI('Magic money exists', 'Pimpin market square in bright daylight', 'wide shot', 'somber cautionary mood', '')
P['public/scenes/act10_011.png'] = DTI('I will not tell you it does not exist', 'Pimpin market square in bright daylight', 'medium shot', 'somber cautionary mood', '')
P['public/scenes/act10_012.png'] = DTI('But I will not advise you to try to get some', 'Pimpin market square in bright daylight', 'medium shot', 'somber cautionary mood', '')
P['public/scenes/act10_013.png'] = DTI('Because look', 'Pimpin market square in bright daylight', 'medium shot', 'somber cautionary mood', '')
P['public/scenes/act10_014.png'] = DTI('Mangalou Prospère', 'villa interior bedroom in bright daylight', 'wide shot, supernatural horror', 'terrifying supernatural mood', '')
P['public/scenes/act10_015.png'] = DTI('It can also be your story', 'Pimpin market square in bright daylight', 'medium shot', 'somber cautionary mood', '')
P['public/scenes/act10_016.png'] = DTI('You who are perhaps greedy for magic money', 'Pimpin market square in bright daylight', 'medium shot', 'somber cautionary mood', '')

let updated = 0;
for (const plan of sb.plans) {
  if (P[plan.sceneFile]) {
    const p = P[plan.sceneFile];
    plan.model = p.model;
    plan.characters = p.characters;
    plan.input.prompt = p.prompt;
    plan.input.image_urls = p.characters;
    plan.input.enhance_prompt = false;
    updated++;
  }
}

fs.writeFileSync('storyboard.json', JSON.stringify(sb, null, 2));
console.log(`Passe 3 terminée : ${updated} plans mis à jour (Actes 8 à 10)`);
console.log(`Edit-image: ${sb.plans.filter(p => p.model === 'flux-3/klein-edit-image').length}`);
console.log(`Text-to-image: ${sb.plans.filter(p => p.model === 'flux-3/klein-text-to-image').length}`);

// Vérifier qu'il n'y a plus de prompts par défaut ou français
let frenchCount = 0;
for (const p of sb.plans) {
  if (p.input.prompt.includes('scène') || p.input.prompt.includes('dramatique') || p.input.prompt.includes('C\'est') || p.input.prompt.includes('L\'argent') || p.input.prompt.includes('De l\'argent')) {
    frenchCount++;
  }
}
console.log(`Prompts contenant du français: ${frenchCount}`);
