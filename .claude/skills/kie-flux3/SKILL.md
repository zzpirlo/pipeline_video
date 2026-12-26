# Skill : kie-flux3 — Génération d'images Kie.ai FLUX 3 (Klein)

## Objet
Ce skill pilote l'API Kie.ai FLUX 3 pour générer les visuels de la pipeline vidéo Remotion :
- **Fiches personnages** (text-to-image) → `public/refs/`
- **Scènes avec cohérence de personnages** (edit-image, jusqu'à 10 références) → `public/scenes/`

Il s'exécute avec les pleins pouvoirs de l'agent : lire ce skill avant tout appel API.

## Quand utiliser ce skill
- Quand il faut produire ou rafraîchir des visuels de personnages ou de scènes pour une vidéo Remotion.
- Jamais pour autre chose que l'API Kie.ai FLUX 3.

## Règles strictes (non négociables)

1. **Clé API** : lire `KIE_API_KEY` directement depuis `process.env.KIE_API_KEY` (déjà exportée dans le shell). Ne jamais l'écrire en dur, ne jamais l'afficher en clair, ne jamais la committer.
2. **File Upload (références personnages)** : `POST https://kieai.redpandaai.co/api/file-base64-upload` avec `Authorization: Bearer <KIE_API_KEY>` et `Content-Type: application/json`. Body : `{ base64Data: "data:image/png;base64,...", uploadPath: "refs", fileName: "mangalou.png" }`. Retourne `response.data.downloadUrl` (URL expire sous 24h → uploader au démarrage de chaque session et garder en mémoire).
3. **Endpoint de création** : `POST https://api.kie.ai/api/v1/jobs/createTask` avec `Authorization: Bearer <KIE_API_KEY>` et `Content-Type: application/json`. Body : `{ model, input: { ... } }`. Retourne `{ data: { taskId } }`.
4. **Modèles** :
   - Fiche personnage : `"flux-3/klein-text-to-image"`
   - Scène avec cohérence (jusqu'à 10 références personnages) : `"flux-3/klein-edit-image"`
5. **Format de génération** : `"aspect_ratio": "16:9"`, `"resolution": "2K"` (majuscules), `"output_format": "png"`.
6. **Paramètres `klein-edit-image`** : `input.image_urls` = tableau d'URLs HTTP(S) publiques (résultats du file upload). `"enhance_prompt": false` pour préserver les traits des personnages de référence. `"enhance_prompt": true` pour `klein-text-to-image`.
7. **Polling** : `GET https://api.kie.ai/api/v1/jobs/recordInfo?taskId=<taskId>` toutes les 4 secondes. Timeout 420s pour `klein-edit-image` (peut prendre jusqu'à 3 min), 240s pour `klein-text-to-image`. Vérifier `data.code === 200` (ou absent), puis `data.data.state === "success"`. Extraire l'URL via `JSON.parse(data.data.resultJson).resultUrls[0]`.
8. **Téléchargement immédiat** : dès l'obtention de l'URL, télécharger l'image en local dans `public/refs/` (personnages) ou `public/scenes/` (scènes).
9. **Pas de régénération** : ne jamais appeler l'API si le fichier cible existe déjà en local (vérifier avant tout appel).
10. **Parallélisme** : maximum 3 à 5 requêtes API en parallèle.
11. **Devis avant tout appel payant** : afficher le devis exact (`nombre d'images × prix unitaire`) et obtenir une confirmation avant d'effectuer les appels API facturables.
12. **Vérification du solde en temps réel** : avant tout appel API payant, appeler `GET https://api.kie.ai/api/v1/chat/credit` avec le header `Authorization: Bearer <KIE_API_KEY>`. Attendre `{ code: 200, msg: "success", data: <nombre_de_crédits> }`. Afficher : les crédits restants, leur équivalent en dollars (1 crédit ≈ $0,005) et le nombre d'images 2K réalisables (2,5 crédits/image). Comparer ce nombre avec les scènes à générer : si le solde est insuffisant, afficher un avertissement clair (combien d'images manquent et combien de crédits/dollars il faut ajouter) avant toute demande de confirmation.

## Exemple de requête de création (klein-edit-image)

```json
{
  "model": "flux-3/klein-edit-image",
  "input": {
    "prompt": "Keep only the character's face, hair, and clothing from the reference image; completely replace the background with [scene setting]... no text, no watermark, no typography, no speech bubbles, clean full-bleed illustration.",
    "image_urls": ["https://download-url-ref.png"],
    "aspect_ratio": "16:9",
    "resolution": "2K",
    "output_format": "png",
    "num_images": 1,
    "enhance_prompt": false
  }
}
```

## Livrable attendu
- Fichiers images PNG dans `public/refs/` et/ou `public/scenes/`, nommés de façon explicite, jamais régénérés s'ils existent déjà.
- Un devis affiché et validé avant tout appel API payant.
