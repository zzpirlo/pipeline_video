import fs from 'node:fs';

const sb = JSON.parse(fs.readFileSync('storyboard.json', 'utf-8'));

// ============================================================
// PASSE 2 : Actes 4 à 7 - Prompts cinématographiques manuels
// Règle jour/nuit : act06_010+ = Jour, tout le reste = Nuit
// ============================================================

const P = {};

const NTI = (subject, setting, camera, mood, extra) => ({
  model: 'flux-3/klein-text-to-image',
  characters: [],
  prompt: `${subject}. ${setting}. ${extra ? extra + '. ' : ''}Dark chiaroscuro night lighting, deep shadows, moonlight, cinematic noir atmosphere, ${mood}, ${camera}. Dark semi-realistic painted graphic novel illustration, rich shadows, subtle film grain, anime cinematic style, 16:9. no text, no watermark, no typography, no speech bubbles, clean full-bleed illustration.`
});

const DTI = (subject, setting, camera, mood, extra) => ({
  model: 'flux-3/klein-text-to-image',
  characters: [],
  prompt: `${subject}. ${setting}. ${extra ? extra + '. ' : ''}Bright warm daylight, harsh sunlit shadows, dusty atmosphere, bright midday sun, ${mood}, ${camera}. Dark semi-realistic painted graphic novel illustration, rich shadows, subtle film grain, anime cinematic style, 16:9. no text, no watermark, no typography, no speech bubbles, clean full-bleed illustration.`
});

const EDIT_N = (char, subject, setting, camera, mood, extra) => ({
  model: 'flux-3/klein-edit-image',
  characters: [`public/refs/${char}.png`],
  prompt: `Keep only the character face, hair, and clothing from the reference image; place ${subject} in ${setting} without carrying over skulls, candles, or ritual props from the reference. Dark semi-realistic painted graphic novel illustration, dramatic chiaroscuro night lighting, deep shadows, moonlight, cinematic noir atmosphere, ${mood}, ${camera}. Dark semi-realistic painted graphic novel illustration, rich shadows, subtle film grain, anime cinematic style, 16:9. no text, no watermark, no typography, no speech bubbles, clean full-bleed illustration.`
});

const EDIT_D = (char, subject, setting, camera, mood, extra) => ({
  model: 'flux-3/klein-edit-image',
  characters: [`public/refs/${char}.png`],
  prompt: `Keep only the character face, hair, and clothing from the reference image; place ${subject} in ${setting} without carrying over skulls, candles, or ritual props from the reference. Dark semi-realistic painted graphic novel illustration, bright warm daylight, harsh sunlit shadows, dusty atmosphere, bright midday sun, ${mood}, ${camera}. Dark semi-realistic painted graphic novel illustration, rich shadows, subtle film grain, anime cinematic style, 16:9. no text, no watermark, no typography, no speech bubbles, clean full-bleed illustration.`
});

// === ACTE 4 : Nuit (855-1045s), act04_001 à act04_019 ===
// Le téléphone maléfique arrive, chauves-souris, ampoules explosent
P['public/scenes/act04_001.png'] = NTI('A cursed mobile phone arriving magically in Mangalou dark living room', 'dark villa interior at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act04_002.png'] = EDIT_N('mangalou', 'Mangalou Prospère receiving the cursed phone', 'his dark living room at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act04_003.png'] = NTI('Thunder storm approaching the villa at night', 'dark villa exterior at night', 'wide shot', 'tense ominous mood', '');
P['public/scenes/act04_004.png'] = NTI('Wind blowing through closed windows and doors', 'dark villa interior at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act04_005.png'] = NTI('Strange noise in the dark house', 'dark villa interior at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act04_006.png'] = NTI('Light bulbs exploding in the dark room', 'dark villa interior at night', 'medium shot', 'terrifying supernatural mood', '');
P['public/scenes/act04_007.png'] = NTI('Light bulbs turning on and exploding', 'dark villa interior at night', 'medium shot', 'terrifying supernatural mood', '');
P['public/scenes/act04_008.png'] = NTI('Bats flying in the dark room', 'dark villa interior at night', 'medium shot', 'terrifying supernatural mood', '');
P['public/scenes/act04_009.png'] = NTI('Multitude of bats filling the room', 'dark villa interior at night', 'wide shot', 'terrifying supernatural mood', '');
P['public/scenes/act04_010.png'] = NTI('Bats flying away, wind ceasing', 'dark villa interior at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act04_011.png'] = NTI('A mobile phone lying on the floor', 'dark villa floor at night', 'low angle close-up', 'tense mysterious mood', '');
P['public/scenes/act04_012.png'] = EDIT_N('mangalou', 'Mangalou Prospère seeing the cursed phone on the floor', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act04_013.png'] = EDIT_N('mangalou', 'Mangalou Prospère confirming the mage sent the cursed phone', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act04_014.png'] = EDIT_N('mangalou', 'Mangalou Prospère planning to use the phone tomorrow', 'his dark living room at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act04_015.png'] = EDIT_N('mangalou', 'Mangalou Prospère planning to throw the phone and ask someone to pick it up', 'his dark living room at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act04_016.png'] = EDIT_N('mangalou', 'Mangalou Prospère knowing the person will be transported to his room', 'his dark living room at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act04_017.png'] = EDIT_N('mangalou', 'Mangalou Prospère knowing the victim will dry up vomiting 300 million bangos', 'his dark living room at night', 'medium shot', 'horrific supernatural mood', '');
P['public/scenes/act04_018.png'] = EDIT_N('mangalou', 'Mangalou Prospère no longer afraid, sure the enrichment method is valid', 'his dark living room at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act04_019.png'] = NTI('Mangalou waking up the next morning preparing to commit his crime', 'dark bedroom at night', 'medium shot', 'tense mysterious ominous mood', '');

// === ACTE 5 : Nuit (1045-1174s), act05_001 à act05_013 ===
// Le lendemain matin - mais règle dit Nuit avant act06_010
P['public/scenes/act05_001.png'] = EDIT_N('mangalou', 'Mangalou Prospère waking up and preparing to commit his forfait', 'dark bedroom at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act05_002.png'] = EDIT_N('mangalou', 'Mangalou Prospère decided to go deposit the phone on the market square', 'dark bedroom at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act05_003.png'] = EDIT_N('mangalou', 'Mangalou Prospère waking up calling Victor', 'dark bedroom at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act05_004.png'] = EDIT_N('victor', 'Victor the butler arriving with breakfast', 'dark dining room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act05_005.png'] = EDIT_N('victor', 'Victor serving a delicious breakfast still heating', 'dark dining room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act05_006.png'] = EDIT_N('victor', 'Victor making sausages for Mangalou', 'dark dining room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act05_007.png'] = EDIT_N('victor', 'Victor serving sausages and coffee still heating', 'dark dining room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act05_008.png'] = EDIT_N('victor', 'Victor frying sausages still cooking', 'dark dining room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act05_009.png'] = EDIT_N('mangalou', 'Mangalou Prospère asking Victor to take out his white Mercedes', 'dark dining room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act05_010.png'] = EDIT_N('victor', 'Victor asking if Mangalou works in the morning', 'dark dining room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act05_011.png'] = EDIT_N('mangalou', 'Mangalou Prospère saying he must go to the market', 'dark dining room at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act05_012.png'] = EDIT_N('victor', 'Victor noting Mangalou has not been to the market', 'dark dining room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act05_013.png'] = EDIT_N('mangalou', 'Mangalou Prospère insisting on going to the market', 'dark dining room at night', 'medium shot', 'tense mysterious ominous mood', '');

// === ACTE 6 : Nuit (act06_001-009) puis Jour (act06_010+), act06_001 à act06_027 ===
// Mangalou au marché, jette le téléphone, Aïcha refuse, commerçants interviennent, Mangalou disparaît
P['public/scenes/act06_001.png'] = EDIT_N('mangalou', 'Mangalou Prospère arriving at the market with his white Mercedes', 'dark market square at night', 'medium shot, vehicle entering frame', 'tense mysterious ominous mood', '');
P['public/scenes/act06_002.png'] = NTI('Merchants commenting on the big car on the market square', 'dark market square at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act06_003.png'] = NTI('Merchants wondering what he is doing with his big car', 'dark market square at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act06_004.png'] = NTI('Merchants calling him a show-off on the market square', 'dark market square at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act06_005.png'] = NTI('Merchants looking at him strangely', 'dark market square at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act06_006.png'] = NTI('Merchants finding him abnormal', 'dark market square at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act06_007.png'] = NTI('Mangalou getting out of his car', 'dark market square at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act06_008.png'] = NTI('Mangalou leaning against his car', 'dark market square at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act06_009.png'] = NTI('Mangalou throwing his mobile phone on the ground', 'dark market square pavement at night', 'low angle close-up', 'tense mysterious ominous mood', '');
P['public/scenes/act06_010.png'] = DTI('A black mobile phone lying in the dusty dirt of a bustling sunlit African open-air market', 'Pimpin market square in bright daylight', 'high-angle close-up, phone on ground', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_011.png'] = DTI('Merchants feet in blurred background around the phone on the ground', 'Pimpin market square in bright daylight', 'low angle close-up, shallow depth of field', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_012.png'] = DTI('Merchants shouting that he is crazy', 'Pimpin market square in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_013.png'] = DTI('Aïcha the young orange seller passing in front of Mangalou', 'Pimpin market square in bright daylight', 'medium shot, young girl character', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_014.png'] = EDIT_D('aicha', 'Aïcha young orange seller with basket of mandarines', 'Pimpin market square in bright daylight', 'medium shot', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_015.png'] = DTI('Mangalou speaking to Aïcha and showing her the phone', 'Pimpin market square in bright daylight', 'medium shot, two characters', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_016.png'] = DTI('Merchants wanting to see what is happening', 'Pimpin market square in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_017.png'] = DTI('Merchants saying the man is not normal', 'Pimpin market square in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_018.png'] = DTI('Merchants deciding to go see what is happening', 'Pimpin market square in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_019.png'] = DTI('Merchants ready to intervene if he wants to harm the girl', 'Pimpin market square in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_020.png'] = DTI('Mangalou telling the girl to pick up his phone', 'Pimpin market square in bright daylight', 'medium shot', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_021.png'] = EDIT_D('aicha', 'Aïcha refusing to pick up the phone', 'Pimpin market square in bright daylight', 'medium shot, young girl character', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_022.png'] = EDIT_D('mangalou', 'Mangalou telling Aïcha to pick up his phone', 'Pimpin market square in bright daylight', 'medium shot', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_023.png'] = DTI('High-angle close-up of a black mobile phone lying in the dusty dirt of a bustling sunlit African open-air market', 'Pimpin market square pavement in bright daylight', 'high-angle close-up, feet of merchants in blurred background', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_024.png'] = DTI('Merchants intervening and confronting Mangalou', 'Pimpin market square in bright daylight', 'medium shot, crowd surrounding', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_025.png'] = EDIT_D('idriss', 'Idriss very tall muscular chief of merchants in bright grand boubou', 'Pimpin market square in bright daylight', 'low angle, emphasizing height', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_026.png'] = EDIT_D('mangalou', 'Mangalou Prospère forced to pick up his own phone', 'Pimpin market square in bright daylight', 'medium shot', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act06_027.png'] = DTI('A detonation and Mangalou disappearing in front of everyone', 'Pimpin market square in bright daylight', 'wide shot, chaotic supernatural', 'terrifying supernatural mood', '');

// === ACTE 7 : Jour (1410-1624s), act07_001 à act07_022 ===
// Les commerçants enquêtent, trouvent la carte d'identité, vont chez Mangalou
P['public/scenes/act07_001.png'] = DTI('Merchants saying Mangalou disappeared', 'Pimpin market square in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_002.png'] = DTI('Merchants finding Mangalou ID card on the Mercedes seat', 'white Mercedes interior in bright daylight', 'close-up shot, ID card on seat', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_003.png'] = DTI('Merchants deciding to go to Mangalou house', 'Pimpin market square in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_004.png'] = DTI('At least 30 merchants crowding into an old truck', 'dusty road in bright daylight', 'wide shot, old truck full of people', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_005.png'] = DTI('Merchants getting on the old truck', 'dusty road in bright daylight', 'medium shot, people boarding truck', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_006.png'] = DTI('The old truck leaving in a cloud of dust and bad fuel', 'dusty road in bright daylight', 'wide shot, truck moving away', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_007.png'] = DTI('The old truck arriving in Gorgorean residential neighborhood', 'dusty road in bright daylight', 'wide shot, truck arriving', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_008.png'] = DTI('The truck stopping in front of a beautiful villa at 55 Gorgorean Avenue', 'villa entrance in bright daylight', 'medium shot, villa facade', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_009.png'] = DTI('Merchants identifying the house from the ID card', 'villa entrance in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_010.png'] = DTI('Merchants shouting to show the ID card', 'villa entrance in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_011.png'] = DTI('Merchants confirming 55 Gorgorean Avenue', 'villa entrance in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_012.png'] = DTI('Merchants confirming this is the villa', 'villa entrance in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_013.png'] = DTI('Merchants asking for silence', 'villa entrance in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_014.png'] = DTI('Merchants asking who will knock on the door', 'villa entrance in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_015.png'] = DTI('Letting Idriss knock on the door', 'villa entrance in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_016.png'] = EDIT_D('idriss', 'Idriss himself knocking on the villa door', 'villa entrance in bright daylight', 'medium shot, tall man in boubou', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_017.png'] = DTI('Idriss knocking on the door asking if anyone is there', 'villa entrance in bright daylight', 'medium shot, tall man at door', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_018.png'] = DTI('No one answering, merchants thinking they are doing sorcery inside', 'villa entrance in bright daylight', 'medium shot, crowd', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_019.png'] = DTI('Idriss trying again to knock on the door', 'villa entrance in bright daylight', 'medium shot, tall man at door', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_020.png'] = DTI('Someone finally opening the door', 'villa entrance in bright daylight', 'medium shot, door opening', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_021.png'] = EDIT_D('libertine', 'Libertine Mangalou opening the door, face in tears and terrorized', 'villa entrance in bright daylight', 'medium close-up, emotional on face', 'harsh exposed pitiless daylight mood', '');
P['public/scenes/act07_022.png'] = EDIT_D('libertine', 'Libertine Mangalou asked if her husband is there', 'villa entrance in bright daylight', 'medium close-up', 'harsh exposed pitiless daylight mood', '');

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
console.log(`Passe 2 terminée : ${updated} plans mis à jour (Actes 4 à 7)`);
console.log(`Edit-image: ${sb.plans.filter(p => p.model === 'flux-3/klein-edit-image').length}`);
console.log(`Text-to-image: ${sb.plans.filter(p => p.model === 'flux-3/klein-text-to-image').length}`);
