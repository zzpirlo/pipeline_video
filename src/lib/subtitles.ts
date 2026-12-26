import { SUBTITLES as RAW_SUBTITLES } from '../generated/subtitles-data';
import type { SubtitleEntry } from '../generated/subtitles-data';

/** Balise de silence non parlé à retirer des textes affichés à l'écran. */
const SILENCE_TAG = /\[SILENCE[^\]]*\]/g;

/**
 * Mention de fin (crédit de sous-titrage, ex. "Sous-titrage Société Radio-Canada")
 * présente après le dernier dialogue : elle ne doit pas être brûlée à l'image.
 */
const FINAL_MENTION = /sous.?titrage|radio.?canada|subtitling/i;

function cleanText(text: string): string {
  return text.replace(SILENCE_TAG, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Sous-titres prêts à l'affichage :
 *  - balises [SILENCE] retirées,
 *  - entrées vides après nettoyage exclues,
 *  - mention finale de générique exclue.
 */
export const SUBTITLES: SubtitleEntry[] = RAW_SUBTITLES.map((s) => ({ ...s, text: cleanText(s.text) }))
  .filter((s) => s.text.length > 0 && !FINAL_MENTION.test(s.text));

export type { SubtitleEntry } from '../generated/subtitles-data';
export { cleanText };
