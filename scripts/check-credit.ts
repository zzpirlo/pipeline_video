import fs from 'node:fs';

const API_KEY = process.env.KIE_API_KEY;
if (!API_KEY) {
  console.error('ERREUR : KIE_API_KEY non définie dans l\'environnement.');
  process.exit(1);
}

const CREDIT_URL = 'https://api.kie.ai/api/v1/chat/credit';
const PRICE_PER_CREDIT_USD = 0.005;
const COST_PER_IMAGE_2K_CREDITS = 2.5;
const IMAGES_MANQUANTES = 220;

async function main(): Promise<void> {
  console.log(`Appel GET ${CREDIT_URL} ...`);
  const res = await fetch(CREDIT_URL, {
    headers: { Authorization: `Bearer ${API_KEY}` },
  });

  const txt = await res.text().catch(() => '');
  if (!res.ok) {
    console.error(`Erreur HTTP ${res.status} : ${txt.slice(0, 500)}`);
    process.exit(1);
  }

  let data: any;
  try {
    data = JSON.parse(txt);
  } catch {
    console.error(`Réponse non-JSON : ${txt.slice(0, 500)}`);
    process.exit(1);
  }

  if (data.code !== 200) {
    console.error(`Kie.ai a retourné code ${data.code} : ${data.msg ?? txt.slice(0, 500)}`);
    process.exit(1);
  }

  const credits: number = Number(data.data);
  if (!Number.isFinite(credits)) {
    console.error(`Valeur de crédits invalide : ${JSON.stringify(data.data)}`);
    process.exit(1);
  }

  const dollars = credits * PRICE_PER_CREDIT_USD;
  const imagesPossibles = Math.floor(credits / COST_PER_IMAGE_2K_CREDITS);
  const realisablesSurManquantes = Math.min(imagesPossibles, IMAGES_MANQUANTES);
  const manquantesRestantes = IMAGES_MANQUANTES - realisablesSurManquantes;

  console.log('=== Solde Kie.ai ===');
  console.log(`Crédits restants : ${credits}`);
  console.log(`Équivalent en dollars : $${dollars.toFixed(2)} (1 crédit = $0,005)`);
  console.log(`Coût image 2K : ${COST_PER_IMAGE_2K_CREDITS} crédits`);
  console.log(`Images 2K réalisables au total avec ce solde : ${imagesPossibles}`);
  console.log(`Scènes manquantes : ${IMAGES_MANQUANTES}`);
  console.log(`➜ Ce solde permet de générer ${realisablesSurManquantes} image(s) sur les ${IMAGES_MANQUANTES} manquantes`);
  if (manquantesRestantes > 0) {
    const creditsManquants = manquantesRestantes * COST_PER_IMAGE_2K_CREDITS;
    console.log(`   Il manque encore ${manquantesRestantes} image(s) (≈ ${creditsManquants} crédits, $${(creditsManquants * PRICE_PER_CREDIT_USD).toFixed(2)})`);
  } else {
    console.log('   Solde suffisant pour couvrir toutes les scènes manquantes.');
  }
}

main().catch((err) => {
  console.error('Erreur fatale:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
