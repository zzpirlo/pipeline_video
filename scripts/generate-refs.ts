import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

const API_KEY = process.env.KIE_API_KEY;
if (!API_KEY) {
  console.error('ERREUR : KIE_API_KEY non définie dans l\'environnement.');
  process.exit(1);
}

// Vrais endpoints Kie.ai FLUX 3 (OpenAPI fournie)
const CREATE_TASK_URL = 'https://api.kie.ai/api/v1/jobs/createTask';
const POLL_TASK_URL = 'https://api.kie.ai/api/v1/jobs/recordInfo';

const POLL_INTERVAL_MS = 4000;
const POLL_TIMEOUT_MS = 240_000;
const MAX_PARALLEL = 4;
const PRICE_PER_IMAGE = 0.008;

const REFS_DIR = path.join('public', 'refs');

const CHARACTERS: { file: string; prompt: string }[] = [
  {
    file: 'mangalou.png',
    prompt:
      'anime cinematic style, dark and realistic, African occult thriller atmosphere, dramatic lighting, film grain, cinematic composition. Mangalou Prospère, middle-aged African businessman, wrinkled luxury suit, stern and anxious look, dark moody room, shadows, 16:9, highly detailed.',
  },
  {
    file: 'mage.png',
    prompt:
      'anime cinematic style, dark and realistic, African occult thriller atmosphere, dramatic lighting, film grain, cinematic composition. Le Mage Dombala-Balé, Indian occult master in Bombay, dark turban, grey beard, ritual necklace, smoky room, incense smoke, mysterious atmosphere, 16:9, highly detailed.',
  },
  {
    file: 'aicha.png',
    prompt:
      'anime cinematic style, dark and realistic, African occult thriller atmosphere, dramatic lighting, film grain, cinematic composition. Aïcha, young orange seller at the market, simple colorful clothes, basket of oranges, market background, natural light with dramatic shadows, 16:9, highly detailed.',
  },
  {
    file: 'idriss.png',
    prompt:
      'anime cinematic style, dark and realistic, African occult thriller atmosphere, dramatic lighting, film grain, cinematic composition. Idriss, chief of the merchants, very tall and muscular man, bright shiny grand boubou, imposing presence, market square background, 16:9, highly detailed.',
  },
  {
    file: 'libertine.png',
    prompt:
      'anime cinematic style, dark and realistic, African occult thriller atmosphere, dramatic lighting, film grain, cinematic composition. Libertine Mangalou, wife of Mangalou, elegant dress, face in tears and terrified, dark villa interior, dramatic lighting, 16:9, highly detailed.',
  },
  {
    file: 'victor.png',
    prompt:
      'anime cinematic style, dark and realistic, African occult thriller atmosphere, dramatic lighting, film grain, cinematic composition. Victor, butler in uniform serving breakfast, formal attire, tray with food, elegant dining room, soft dramatic lighting, 16:9, highly detailed.',
  },
];

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function createImage(prompt: string): Promise<string> {
  const res = await fetch(CREATE_TASK_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'flux-3/klein-text-to-image',
      input: {
        prompt,
        aspect_ratio: '16:9',
        resolution: '1K',
        output_format: 'png',
        num_images: 1,
        enhance_prompt: true,
      },
    }),
  });

  const txt = await res.text().catch(() => '');
  if (!res.ok) {
    throw new Error(`Kie.ai création échouée (${res.status}): ${txt}`);
  }

  // Kie.ai retourne HTTP 200 même en cas d'erreur métier : vérifier le champ code
  let data: any;
  try {
    data = JSON.parse(txt);
  } catch {
    throw new Error(`Kie.ai création a retourné un corps non-JSON: ${txt.slice(0, 500)}`);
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

async function pollImage(taskId: string): Promise<string> {
  const deadline = Date.now() + POLL_TIMEOUT_MS;
  while (Date.now() < deadline) {
    await sleep(POLL_INTERVAL_MS);
    // URL exacte : GET https://api.kie.ai/api/v1/jobs/recordInfo?taskId={taskId}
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
      continue; // réponse non-JSON, on retry
    }

    // Vérifier le champ code métier (Kie.ai retourne HTTP 200 même en cas d'erreur métier)
    if (data.code !== undefined && data.code !== 200) {
      continue; // pas encore prêt ou erreur temporaire, on retry
    }

    const state: string = data.data?.state ?? data.state ?? '';
    const resultJson: string = data.data?.resultJson ?? data.resultJson ?? '';

    if (state === 'success' || resultJson.includes('resultUrls')) {
      // Extraction : JSON.parse(data.resultJson).resultUrls[0]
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
    // state en cours (pending/processing), on continue de poller
  }
  throw new Error(`Timeout polling Kie.ai après ${POLL_TIMEOUT_MS / 1000}s pour la tâche ${taskId}`);
}

async function downloadImage(url: string, dest: string): Promise<void> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Téléchargement échoué (${res.status}) pour ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
}

async function generateOne(char: { file: string; prompt: string }): Promise<{ file: string; ok: boolean; error?: string }> {
  const dest = path.join(REFS_DIR, char.file);
  if (fs.existsSync(dest)) {
    return { file: char.file, ok: true }; // déjà présent, pas de régénération
  }
  try {
    const taskId = await createImage(char.prompt);
    const url = await pollImage(taskId);
    await downloadImage(url, dest);
    return { file: char.file, ok: true };
  } catch (err: unknown) {
    return { file: char.file, ok: false, error: err instanceof Error ? err.message : String(err) };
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
  console.log('=== Script de génération des fiches personnages Kie.ai FLUX 3 ===');
  console.log(`Création : POST ${CREATE_TASK_URL}`);
  console.log(`Polling  : GET ${POLL_TASK_URL}?taskId=...`);
  console.log(`Modèle : flux-3/klein-text-to-image`);
  console.log(`Format : aspect_ratio=16:9, resolution=1K, output_format=png`);
  console.log(`Destination : ${REFS_DIR}/`);
  console.log(`Parallélisme max : ${MAX_PARALLEL} requêtes`);
  console.log();

  // Déduplication : quels fichiers existent déjà ?
  const existing = CHARACTERS.filter((c) => fs.existsSync(path.join(REFS_DIR, c.file))).map((c) => c.file);
  const toGenerate = CHARACTERS.filter((c) => !fs.existsSync(path.join(REFS_DIR, c.file)));

  if (existing.length > 0) {
    console.log('Déjà présents (non régénérés) :');
    for (const f of existing) console.log(`  - ${f}`);
    console.log();
  }

  const total = toGenerate.length;
  const devis = total * PRICE_PER_IMAGE;
  console.log(`À générer : ${total} image(s)`);
  for (const c of toGenerate) console.log(`  - ${c.file}`);
  console.log();
  console.log(`DEVIS EXACT : ${total} image(s) × $${PRICE_PER_IMAGE.toFixed(3)} = $${devis.toFixed(3)}`);
  console.log();

  if (total === 0) {
    console.log('Tous les fiches personnages existent déjà. Rien à générer.');
    rl.close();
    return;
  }

  const reponse = await question(`Confirmez-vous le lancement de la génération de ces ${total} image(s) pour $${devis.toFixed(3)} ? (oui/non): `);
  if (reponse.trim().toLowerCase() !== 'oui' && reponse.trim().toLowerCase() !== 'o') {
    console.log('Génération annulée par l\'utilisateur.');
    rl.close();
    return;
  }

  fs.mkdirSync(REFS_DIR, { recursive: true });

  const results: { file: string; ok: boolean; error?: string }[] = [];
  const chunks = await chunked(toGenerate, MAX_PARALLEL);
  for (const chunk of chunks) {
    const chunkResults = await Promise.all(chunk.map((c) => generateOne(c)));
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
