import fs from 'node:fs';

const sb = JSON.parse(fs.readFileSync('storyboard.json', 'utf-8'));

// ============================================================
// PASSE 1 : Actes 1 à 3 - Prompts cinématographiques manuels
// Dictionnaire plat par sceneFile
// ============================================================

const P = {};

const NTI = (subject, setting, camera, mood, extra) => ({
  model: 'flux-3/klein-text-to-image',
  characters: [],
  prompt: `${subject}. ${setting}. ${extra ? extra + '. ' : ''}Dark chiaroscuro night lighting, deep shadows, moonlight, cinematic noir atmosphere, ${mood}, ${camera}. Dark semi-realistic painted graphic novel illustration, rich shadows, subtle film grain, anime cinematic style, 16:9. no text, no watermark, no typography, no speech bubbles, clean full-bleed illustration.`
});

const EDIT = (char, subject, setting, camera, mood, extra) => ({
  model: 'flux-3/klein-edit-image',
  characters: [`public/refs/${char}.png`],
  prompt: `Keep only the character face, hair, and clothing from the reference image; place ${subject} in ${setting} without carrying over skulls, candles, or ritual props from the reference. Dark semi-realistic painted graphic novel illustration, dramatic chiaroscuro night lighting, deep shadows, moonlight, cinematic noir atmosphere, ${mood}, ${camera}. Dark semi-realistic painted graphic novel illustration, rich shadows, subtle film grain, anime cinematic style, 16:9. no text, no watermark, no typography, no speech bubbles, clean full-bleed illustration.`
});

// === ACTE 1 : Prologue (Nuit), plans act01_001 à act01_022 ===
P['public/scenes/act01_001.png'] = NTI('Shadowy banknotes materializing from darkness, mystical money appearing from nothing', 'dark occult setting at night', 'close-up shot', 'tense mysterious ominous mood', '');
P['public/scenes/act01_002.png'] = NTI('Magical banknotes floating in darkness, sorcerers and magicians silhouetted', 'dark occult night setting', 'medium shot', 'mysterious ominous mood', '');
P['public/scenes/act01_003.png'] = NTI('Wealthy sorcerers conjuring money from nowhere in darkness', 'dark occult night setting', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act01_004.png'] = NTI('Open Bible with sacred writings illuminated by divine light', 'dark night setting', 'medium close-up', 'tense mysterious mood', '');
P['public/scenes/act01_005.png'] = NTI('Bible pages with black magic overriding divine law', 'dark night setting', 'medium close-up', 'tense mysterious mood', '');
P['public/scenes/act01_006.png'] = NTI('Black magic practitioners summoning money from nowhere, occult ritual', 'dark night setting', 'medium shot', 'terrifying supernatural mood', '');
P['public/scenes/act01_007.png'] = NTI('Magical money with a hidden dark price tag', 'dark occult setting', 'close-up shot', 'tense mysterious ominous mood', '');
P['public/scenes/act01_008.png'] = NTI('Black magic money appearing with hidden cost', 'dark occult night setting', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act01_009.png'] = NTI('People visiting magicians for blood money, high dark magic', 'dark occult night setting', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act01_010.png'] = NTI('Demons stealing money from banks and financial institutions', 'dark occult night setting', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act01_011.png'] = NTI('Demons stealing from financial institutions at night', 'dark night setting', 'wide shot', 'tense mysterious mood', '');
P['public/scenes/act01_012.png'] = NTI('Demons refusing payment in money, demanding blood instead', 'dark occult night setting', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act01_013.png'] = NTI('Demons paid in blood, blood pact and sacrifice imagery', 'dark night setting', 'medium close-up', 'tense mysterious ominous mood', '');
P['public/scenes/act01_014.png'] = NTI('A client visiting a powerful magician for blood money', 'dark occult night setting', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act01_015.png'] = NTI('A client paying with his own blood or family blood for magic money', 'dark occult night setting', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act01_016.png'] = NTI('Accidents and sudden deaths in a family due to blood money pact', 'dark occult night setting', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act01_017.png'] = NTI('The city of Bangos at night, dark urban atmosphere', 'dark urban night setting', 'wide shot', 'mysterious ominous mood', '');
P['public/scenes/act01_018.png'] = NTI('Gorgorean neighborhood at night, dark residential quarter', 'dark night setting', 'wide shot', 'tense mysterious mood', '');
P['public/scenes/act01_019.png'] = NTI('Night sky covered with thick occult clouds hiding moon and stars', 'dark night sky', 'low angle wide shot', 'ominous witching hour mood', '');
P['public/scenes/act01_020.png'] = NTI('Dark night of sorcerers with heavy occult clouds', 'dark night sky', 'wide shot', 'ominous mood', '');
P['public/scenes/act01_021.png'] = NTI('A large villa in Gorgorean neighborhood at night', 'dark residential building at night', 'medium wide shot', 'tense mysterious mood', '');
P['public/scenes/act01_022.png'] = EDIT('mangalou', 'Mangalou Prospère worried anxious businessman', 'his dark villa living room at night', 'medium shot, character isolated in frame', 'tense mysterious ominous mood', '');

// === ACTE 2 : Mangalou et le mage (Nuit), plans act02_001 à act02_026 ===
P['public/scenes/act02_001.png'] = NTI('The city of Bangos and Gorgorean neighborhood at night', 'dark urban night setting', 'wide shot', 'mysterious ominous mood', '');
P['public/scenes/act02_002.png'] = NTI('Night has fallen over Bangos, dark urban atmosphere', 'dark night setting', 'wide shot', 'mysterious ominous mood', '');
P['public/scenes/act02_003.png'] = NTI('Night sky with thick clouds covering moon and stars', 'dark night sky', 'low angle wide shot', 'ominous mood', '');
P['public/scenes/act02_004.png'] = NTI('Night sky with clouds occulting moonlight', 'dark night sky', 'low angle wide shot', 'ominous mood', '');
P['public/scenes/act02_005.png'] = NTI('Dark night of sorcerers in the city', 'dark night setting', 'wide shot', 'ominous mood', '');
P['public/scenes/act02_006.png'] = NTI('Large villa in Gorgorean neighborhood at night', 'dark residential building', 'medium wide shot', 'tense mysterious mood', '');
P['public/scenes/act02_007.png'] = EDIT('mangalou', 'Mangalou Prospère worried concerned man', 'his dark villa living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act02_008.png'] = EDIT('mangalou', 'Mangalou Prospère worried businessman import-export company', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act02_009.png'] = EDIT('mangalou', 'Mangalou Prospère concerned about financial problems', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act02_010.png'] = EDIT('mangalou', 'Mangalou Prospère company in financial receivership', 'his dark living room at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act02_011.png'] = EDIT('mangalou', 'Mangalou Prospère possible commercial bankruptcy', 'his dark living room at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act02_012.png'] = EDIT('mangalou', 'Mangalou Prospère needing 300 million Bangos dollars', 'his dark living room at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act02_013.png'] = EDIT('mangalou', 'Mangalou Prospère saving his import-export company', 'his dark living room at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act02_014.png'] = EDIT('mangalou', 'Mangalou Prospère banks no longer trust him', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act02_015.png'] = NTI('People noticing the company is in deficit', 'dark night setting', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act02_016.png'] = EDIT('mangalou', 'Mangalou Prospère company is deficit', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act02_017.png'] = NTI('Transition moment in the dark night', 'dark night setting', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act02_018.png'] = EDIT('mangalou', 'Mangalou Prospère turning to strange solutions', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act02_019.png'] = EDIT('mangalou', 'Mangalou Prospère seeking forbidden solutions', 'his dark living room at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act02_020.png'] = EDIT('mangalou', 'Mangalou Prospère reading an occult magazine', 'his dark study at night', 'medium close-up, over-the-shoulder on magazine', 'tense mysterious mood', '');
P['public/scenes/act02_021.png'] = EDIT('mangalou', 'Mangalou Prospère reading an occult revue', 'his dark study at night', 'medium close-up, over-the-shoulder on magazine', 'tense mysterious mood', '');
P['public/scenes/act02_022.png'] = EDIT('mangalou', 'Mangalou Prospère seeing advertisements in the revue', 'his dark study at night', 'medium close-up, over-the-shoulder on magazine', 'tense mysterious mood', '');
P['public/scenes/act02_023.png'] = EDIT('mangalou', 'Mangalou Prospère seeing magic house addresses', 'his dark study at night', 'medium close-up, over-the-shoulder on magazine', 'tense mysterious mood', '');
P['public/scenes/act02_024.png'] = EDIT('mangalou', 'Mangalou Prospère gaze attracted to an advertisement', 'his dark study at night', 'medium close-up', 'tense mysterious mood', '');
P['public/scenes/act02_025.png'] = EDIT('mangalou', 'Mangalou Prospère looking at Dombala-Balé magic house advertisement', 'his dark study at night', 'medium close-up', 'tense mysterious mood', '');
P['public/scenes/act02_026.png'] = EDIT('mage', 'Mage Dombala-Balé Indian occult master', 'smoke-filled room in Bombay at night', 'medium shot, hazy smoke mystical lighting', 'tense mysterious mood', '');

// === ACTE 3 : L'appel et le pacte (Nuit), plans act03_001 à act03_038 ===
P['public/scenes/act03_001.png'] = EDIT('mangalou', 'Mangalou Prospère reading occult publicity', 'his dark study at night', 'medium close-up, over-the-shoulder on magazine', 'tense mysterious mood', '');
P['public/scenes/act03_002.png'] = EDIT('mangalou', 'Mangalou Prospère seeing portfolios that make money', 'his dark study at night', 'medium close-up', 'tense mysterious mood', '');
P['public/scenes/act03_003.png'] = EDIT('mangalou', 'Mangalou Prospère seeing sacks that multiply banknotes', 'his dark study at night', 'medium close-up', 'tense mysterious mood', '');
P['public/scenes/act03_004.png'] = EDIT('mangalou', 'Mangalou Prospère wondering if the mage could give more', 'his dark study at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_005.png'] = EDIT('mangalou', 'Mangalou Prospère wondering if the mage could give more', 'his dark study at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_006.png'] = EDIT('mangalou', 'Mangalou Prospère wanting more than a few bills', 'his dark study at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_007.png'] = EDIT('mangalou', 'Mangalou Prospère wanting 300 million Bangos dollars', 'his dark study at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act03_008.png'] = EDIT('mangalou', 'Mangalou Prospère in his living room in darkness', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_009.png'] = EDIT('mangalou', 'Mangalou Prospère reading the revue in darkness', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_010.png'] = EDIT('mangalou', 'Mangalou Prospère with strange ideas crossing his mind', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_011.png'] = EDIT('mangalou', 'Mangalou Prospère realizing his situation', 'his dark study at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_012.png'] = EDIT('mangalou', 'Mangalou Prospère saying he has real problems', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_013.png'] = EDIT('mangalou', 'Mangalou Prospère import-export company troubles', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_014.png'] = EDIT('mangalou', 'Mangalou Prospère company in financial receivership', 'his dark living room at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act03_015.png'] = EDIT('mangalou', 'Mangalou Prospère believing he will be put in administrative bankruptcy', 'his dark living room at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act03_016.png'] = EDIT('mangalou', 'Mangalou Prospère state no longer supporting him', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_017.png'] = EDIT('mangalou', 'Mangalou Prospère banks refusing loans', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_018.png'] = EDIT('mangalou', 'Mangalou Prospère company not bringing anything anymore', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_019.png'] = EDIT('mangalou', 'Mangalou Prospère wondering if he had 300 million Bangos dollars', 'his dark living room at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act03_020.png'] = EDIT('mangalou', 'Mangalou Prospère thinking he could redress his company', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_021.png'] = EDIT('mangalou', 'Mangalou Prospère wondering who will give him the money', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_022.png'] = EDIT('mangalou', 'Mangalou Prospère state refusing to help', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_023.png'] = EDIT('mangalou', 'Mangalou Prospère banks refusing credit', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_024.png'] = EDIT('mangalou', 'Mangalou Prospère thinking about his situation', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_025.png'] = EDIT('mangalou', 'Mangalou Prospère having an idea', 'his dark living room at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_026.png'] = EDIT('mangalou', 'Mangalou Prospère seeing Dombala Balé magic house on prospectus', 'his dark study at night', 'medium close-up, over-the-shoulder on prospectus', 'tense mysterious mood', '');
P['public/scenes/act03_027.png'] = EDIT('mangalou', 'Mangalou Prospère seeing magic house selling portfolios', 'his dark study at night', 'medium close-up, over-the-shoulder on prospectus', 'tense mysterious mood', '');
P['public/scenes/act03_028.png'] = EDIT('mangalou', 'Mangalou Prospère seeing portfolios that make money', 'his dark study at night', 'medium close-up', 'tense mysterious mood', '');
P['public/scenes/act03_029.png'] = EDIT('mangalou', 'Mangalou Prospère seeing sacks multiplying banknotes', 'his dark study at night', 'medium close-up', 'tense mysterious mood', '');
P['public/scenes/act03_030.png'] = EDIT('mangalou', 'Mangalou Prospère thinking it is just games', 'his dark study at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_031.png'] = EDIT('mangalou', 'Mangalou Prospère needing a big sum of money', 'his dark study at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act03_032.png'] = EDIT('mangalou', 'Mangalou Prospère needing 300 million Bangos dollars', 'his dark study at night', 'medium shot', 'tense mysterious ominous mood', '');
P['public/scenes/act03_033.png'] = EDIT('mangalou', 'Mangalou Prospère thinking of calling the mage', 'his dark study at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_034.png'] = EDIT('mangalou', 'Mangalou Prospère wondering if the mage could intervene', 'his dark study at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_035.png'] = EDIT('mangalou', 'Mangalou Prospère deciding to try calling', 'his dark study at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_036.png'] = EDIT('mangalou', 'Mangalou Prospère deciding to risk it', 'his dark study at night', 'medium shot', 'tense mysterious mood', '');
P['public/scenes/act03_037.png'] = EDIT('mangalou', 'Mangalou Prospère dialing the number to the Indies', 'his dark study at night', 'medium close-up, hand on telephone', 'tense mysterious mood', '');
P['public/scenes/act03_038.png'] = NTI('Telephone ringing, call to Bombay India Dombala mage', 'dark study at night', 'close-up shot, telephone on table', 'tense mysterious mood', '');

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
console.log(`Passe 1 terminée : ${updated} plans mis à jour (Actes 1 à 3)`);
console.log(`Edit-image: ${sb.plans.filter(p => p.model === 'flux-3/klein-edit-image').length}`);
console.log(`Text-to-image: ${sb.plans.filter(p => p.model === 'flux-3/klein-text-to-image').length}`);
