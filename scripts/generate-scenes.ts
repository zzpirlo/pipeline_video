import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

const API_KEY = process.env.KIE_API_KEY;
if (!API_KEY) {
  console.error('ERREUR : KIE_API_KEY non définie dans l\'environnement.');
  process.exit(1);
}

// Endpoints Kie.ai FLUX 3 (docs.kie.ai)
const UPLOAD_URL = 'https://kieai.redpandaai.co/api/file-base64-upload';
const CREATE_TASK_URL = 'https://api.kie.ai/api/v1/jobs/createTask';
const POLL_TASK_URL = 'https://api.kie.ai/api/v1/jobs/recordInfo';

const POLL_INTERVAL_MS = 4000;
const POLL_TIMEOUT_EDIT_MS = 420_000;   // klein-edit-image : jusqu'à 3 min
const POLL_TIMEOUT_T2I_MS = 240_000;    // klein-text-to-image
const MAX_PARALLEL = 2;
const PRICE_PER_IMAGE_2K = 0.0125;
const CREATE_TASK_MIN_INTERVAL_MS = 1500; // pause entre deux créations de tâche (anti-429)
const RETRY_MAX = 5;                      // nombre de tentatives en cas de 429
const RETRY_DELAY_MS = 15000;             // attente entre deux tentatives (15s)
const CREDIT_URL = 'https://api.kie.ai/api/v1/chat/credit';
const PRICE_PER_CREDIT_USD = 0.005;
const COST_PER_IMAGE_2K_CREDITS = 2.5;

const REFS_DIR = path.join('public', 'refs');
const SCENES_DIR = path.join('public', 'scenes');
const STORYBOARD_PATH = 'storyboard.json';

const sb = JSON.parse(fs.readFileSync(STORYBOARD_PATH, 'utf-8'));
const plans: Array<{
  start: number;
  end: number;
  texte: string;
  acte: number;
  sceneFile: string;
  model: string;
  characters: string[];
  input: {
    prompt: string;
    aspect_ratio: string;
    resolution: string;
    output_format: string;
    num_images: number;
    enhance_prompt: boolean;
    image_urls?: string[];
  };
}> = sb.plans;

// Cache des URLs de références uploadées (nom fichier -> downloadUrl)
const refUrlCache: Record<string, string> = {};

// Horodatage de la dernière création de tâche (pour respecter l'intervalle anti-429)
let lastCreateTaskTs = 0;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Vérification du solde Kie.ai en temps réel (GET /api/v1/chat/credit)
async function fetchRemainingCredits(): Promise<number | null> {
  try {
    const res = await fetch(CREDIT_URL, {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });
    if (!res.ok) {
      console.log(`  (solde indisponible : HTTP ${res.status})`);
      return null;
    }
    const data = await res.json();
    if (data.code !== 200) {
      console.log(`  (solde indisponible : code ${data.code} - ${data.msg ?? ''})`);
      return null;
    }
    const c = Number(data.data);
    return Number.isFinite(c) ? c : null;
  } catch {
    console.log('  (solde indisponible : erreur réseau)');
    return null;
  }
}

function fileToBase64(filePath: string): string {
  const buf = fs.readFileSync(filePath);
  return `data:image/png;base64,${buf.toString('base64')}`;
}

async function uploadRef(fileName: string): Promise<string> {
  if (refUrlCache[fileName]) {
    return refUrlCache[fileName];
  }
  const filePath = path.join(REFS_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Référence introuvable : ${filePath}`);
  }
  const base64Data = fileToBase64(filePath);
  const res = await fetch(UPLOAD_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      base64Data,
      uploadPath: 'refs',
      fileName,
    }),
  });
  const txt = await res.text().catch(() => '');
  if (!res.ok) {
    throw new Error(`File upload échoué (${res.status}) pour ${fileName}: ${txt}`);
  }
  let data: any;
  try {
    data = JSON.parse(txt);
  } catch {
    throw new Error(`File upload a retourné un corps non-JSON pour ${fileName}: ${txt.slice(0, 500)}`);
  }
  const downloadUrl: string = data.data?.downloadUrl;
  if (!downloadUrl) {
    throw new Error(`Aucun downloadUrl dans la réponse d'upload pour ${fileName}: ${JSON.stringify(data).slice(0, 500)}`);
  }
  refUrlCache[fileName] = downloadUrl;
  console.log(`  [UPLOAD] ${fileName} → ${downloadUrl}`);
  return downloadUrl;
}

async function uploadAllRefs(): Promise<void> {
  const refFiles = fs.existsSync(REFS_DIR) ? fs.readdirSync(REFS_DIR).filter((f) => f.endsWith('.png')) : [];
  console.log(`Upload de ${refFiles.length} référence(s) personnage vers Kie.ai...`);
  for (const f of refFiles) {
    await uploadRef(f);
  }
  console.log();
}

function isRateLimited(code: number | undefined, status: number): boolean {
  return code === 429 || status === 429;
}

async function createTask(input: any, model: string): Promise<string> {
  let lastErr = '';
  for (let attempt = 1; attempt <= RETRY_MAX; attempt++) {
    // Respect l'intervalle minimal entre deux créations de tâche (anti-429).
    const now = Date.now();
    const elapsed = now - lastCreateTaskTs;
    if (elapsed > 0 && elapsed < CREATE_TASK_MIN_INTERVAL_MS) {
      await sleep(CREATE_TASK_MIN_INTERVAL_MS - elapsed);
    }

    const res = await fetch(CREATE_TASK_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model, input }),
    });

    const txt = await res.text().catch(() => '');
    lastCreateTaskTs = Date.now();

    if (!res.ok) {
      lastErr = `Erreur HTTP ${res.status}: ${txt.slice(0, 500)}`;
      if (isRateLimited(undefined, res.status) && attempt < RETRY_MAX) {
        console.log(`  [429] Nouvelle tentative ${attempt}/${RETRY_MAX} après ${RETRY_DELAY_MS / 1000}s...`);
        await sleep(RETRY_DELAY_MS);
        continue;
      }
      throw new Error(`Kie.ai création échouée (${res.status}): ${txt}`);
    }

    let data: any;
    try {
      data = JSON.parse(txt);
    } catch {
      throw new Error(`Kie.ai création a retourné un corps non-JSON: ${txt.slice(0, 500)}`);
    }

    if (data.code === 429) {
      lastErr = `Kie.ai code 429: ${data.msg ?? txt.slice(0, 500)}`;
      if (attempt < RETRY_MAX) {
        console.log(`  [429] Nouvelle tentative ${attempt}/${RETRY_MAX} après ${RETRY_DELAY_MS / 1000}s...`);
        await sleep(RETRY_DELAY_MS);
        continue;
      }
      throw new Error(`Kie.ai création a échoué après ${RETRY_MAX} tentatives (code 429): ${lastErr}`);
    }

    if (data.code !== 200) {
      throw new Error(`Kie.ai création a échoué (code ${data.code}): ${data.msg ?? txt.slice(0, 500)}`);
    }

    const taskId: string = data.data?.taskId;
    if (!taskId) {
      throw new Error(`Aucun taskId dans la réponse Kie.ai: ${JSON.stringify(data).slice(0, 500)}`);
    }
    return taskId;
  }
  throw new Error(`Kie.ai création a échoué après ${RETRY_MAX} tentatives: ${lastErr}`);
}

async function pollTask(taskId: string, isEdit: boolean): Promise<string> {
  const timeoutMs = isEdit ? POLL_TIMEOUT_EDIT_MS : POLL_TIMEOUT_T2I_MS;
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    await sleep(POLL_INTERVAL_MS);
    const pollUrl = `${POLL_TASK_URL}?taskId=${encodeURIComponent(taskId)}`;
    const res = await fetch(pollUrl, {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });

    const txt = await res.text().catch(() => '');
    if (!res.ok) {
      throw new Error(`Kie.ai polling échoué (${res.status}): ${txt}`);
    }

    let data: any;
    try {
      data = JSON.parse(txt);
    } catch {
      continue;
    }

    if (data.code !== undefined && data.code !== 200) {
      continue;
    }

    const state: string = data.data?.state ?? data.state ?? '';
    const resultJson: string = data.data?.resultJson ?? data.resultJson ?? '';

    if (state === 'success' || resultJson.includes('resultUrls')) {
      let parsed: any = resultJson;
      if (typeof resultJson === 'string') {
        try {
          parsed = JSON.parse(resultJson);
        } catch {
          parsed = {};
        }
      }
      const urls: string[] = parsed?.resultUrls ?? [];
      if (urls.length > 0) {
        return urls[0];
      }
      if (state === 'success') {
        continue;
      }
    }

    if (state === 'fail') {
      throw new Error(`Kie.ai tâche échouée (state=fail): ${data.data?.failMsg ?? data.failMsg ?? txt.slice(0, 500)}`);
    }
  }
  throw new Error(`Timeout polling Kie.ai après ${timeoutMs / 1000}s pour la tâche ${taskId}`);
}

async function downloadImage(url: string, dest: string): Promise<void> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Téléchargement échoué (${res.status}) pour ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
}

async function generateOne(plan: typeof plans[0], refUrls: Record<string, string>): Promise<{ file: string; ok: boolean; error?: string }> {
  const dest = path.join(SCENES_DIR, path.basename(plan.sceneFile));
  if (fs.existsSync(dest)) {
    return { file: plan.sceneFile, ok: true };
  }
  try {
    const isEdit = plan.model === 'flux-3/klein-edit-image';
    const input: any = {
      prompt: plan.input.prompt,
      aspect_ratio: plan.input.aspect_ratio,
      resolution: '2K',
      output_format: 'png',
      num_images: 1,
      enhance_prompt: isEdit ? false : true,
    };
    if (isEdit && plan.characters.length > 0) {
      const imageUrls: string[] = [];
      for (const charPath of plan.characters) {
        const fileName = path.basename(charPath);
        const url = refUrls[fileName];
        if (!url) {
          throw new Error(`Pas d'URL d'upload pour la référence ${fileName}`);
        }
        imageUrls.push(url);
      }
      input.image_urls = imageUrls;
      input.enhance_prompt = false;
    }
    const taskId = await createTask(input, plan.model);
    const url = await pollTask(taskId, isEdit);
    await downloadImage(url, dest);
    return { file: plan.sceneFile, ok: true };
  } catch (err: unknown) {
    return { file: plan.sceneFile, ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

async function chunked<T>(items: T[], size: number): Promise<T[][]> {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const question = (q: string): Promise<string> =>
  new Promise((resolve) => rl.question(q, resolve));

async function main() {
  console.log('=== Script de génération des scènes Kie.ai FLUX 3 (2K) ===');
  console.log(`Upload refs : POST ${UPLOAD_URL}`);
  console.log(`Création    : POST ${CREATE_TASK_URL}`);
  console.log(`Polling     : GET ${POLL_TASK_URL}?taskId=...`);
  console.log(`Modèles     : flux-3/klein-text-to-image / flux-3/klein-edit-image`);
  console.log(`Format      : aspect_ratio=16:9, resolution=2K, output_format=png`);
  console.log(`Destination : ${SCENES_DIR}/`);
  console.log(`Parallélisme max : ${MAX_PARALLEL} requêtes`);
  console.log(`Reprise automatique : les fichiers existants ne sont pas régénérés`);
  console.log(`Timeout polling : 420s (edit-image) / 240s (text-to-image)`);
  console.log();

  // 1. Upload des références personnages
  await uploadAllRefs();

  const existing = plans.filter((p) => fs.existsSync(path.join(SCENES_DIR, path.basename(p.sceneFile))));
  const toGenerate = plans.filter((p) => !fs.existsSync(path.join(SCENES_DIR, path.basename(p.sceneFile))));

  if (existing.length > 0) {
    console.log(`Déjà présents (non régénérés) : ${existing.length}`);
    console.log();
  }

  const total = toGenerate.length;

  // Vérification du solde Kie.ai en temps réel avant tout appel payant
  const credits = await fetchRemainingCredits();
  if (credits !== null) {
    const dollars = credits * PRICE_PER_CREDIT_USD;
    const imagesParSolde = Math.floor(credits / COST_PER_IMAGE_2K_CREDITS);
    console.log();
    console.log(`SOLDE KIE.AI (temps réel) : ${credits} crédits ≈ $${dollars.toFixed(2)}`);
    console.log(`Images 2K réalisables avec ce solde : ${imagesParSolde}`);
    console.log(`Scènes à générer : ${total}`);
    if (imagesParSolde < total) {
      const manque = total - imagesParSolde;
      const creditsManquants = manque * COST_PER_IMAGE_2K_CREDITS;
      console.log(`ATTENTION : solde insuffisant pour les ${total} image(s). Il manque ${manque} image(s) (≈ ${creditsManquants} crédits / $${(creditsManquants * PRICE_PER_CREDIT_USD).toFixed(2)}).`);
    } else {
      console.log(`Solde suffisant pour couvrir les ${total} image(s) à générer.`);
    }
    console.log();
  } else {
    console.log();
    console.log(`(Impossible de consulter le solde Kie.ai en temps réel — poursuite avec le devis estimatif.)`);
    console.log();
  }

  const devis = total * PRICE_PER_IMAGE_2K;
  console.log(`À générer : ${total} image(s) en 2K`);
  console.log();
  console.log(`DEVIS EXACT : ${total} image(s) × $${PRICE_PER_IMAGE_2K.toFixed(4)} = $${devis.toFixed(4)}`);
  console.log();

  if (total === 0) {
    console.log('Toutes les scènes existent déjà. Rien à générer.');
    rl.close();
    return;
  }

  let reponse = '';
  const envConfirm = process.env.CONFIRM_SCENES;
  if (envConfirm) {
    reponse = envConfirm;
    console.log(`Confirmation via CONFIRM_SCENES=${envConfirm}`);
  } else {
    reponse = await question(`Confirmez-vous le lancement de la génération de ces ${total} image(s) en 2K pour $${devis.toFixed(4)} ? (oui/non): `);
  }
  if (reponse.trim().toLowerCase() !== 'oui' && reponse.trim().toLowerCase() !== 'o') {
    console.log('Génération annulée par l\'utilisateur.');
    rl.close();
    return;
  }

  fs.mkdirSync(SCENES_DIR, { recursive: true });

  const results: { file: string; ok: boolean; error?: string }[] = [];
  const chunks = await chunked(toGenerate, MAX_PARALLEL);
  for (const chunk of chunks) {
    const chunkResults = await Promise.all(chunk.map((p) => generateOne(p, refUrlCache)));
    results.push(...chunkResults);
    if (chunks.indexOf(chunk) < chunks.length - 1) {
      await sleep(1000);
    }
  }

  console.log();
  console.log('=== Résultat ===');
  let success = 0;
  let fail = 0;
  for (const r of results) {
    if (r.ok) {
      console.log(`  [OK] ${r.file}`);
      success++;
    } else {
      console.log(`  [ERREUR] ${r.file}: ${r.error}`);
      fail++;
    }
  }
  console.log(`\n${success} réussite(s), ${fail} échec(s).`);
  rl.close();
}

main().catch((err) => {
  console.error('Erreur fatale:', err);
  rl.close();
  process.exit(1);
});
