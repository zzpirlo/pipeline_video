import fs from 'node:fs';
import path from 'node:path';

const SRC = path.join('public', 'audio.wav');
const OUT_DIR = path.join('public', 'audio');

// [acte, startSec, endSec] extraits de storyboard.json (10 actes)
const ACTES = [
  [1, 0, 228.4],
  [2, 228.4, 470.84],
  [3, 470.84, 855.24],
  [4, 855.24, 1045.24],
  [5, 1045.24, 1174.46],
  [6, 1174.46, 1410.36],
  [7, 1410.36, 1624.48],
  [8, 1624.48, 1894.16],
  [9, 1894.16, 2120.62],
  [10, 2120.62, 2359.4],
];

function readUInt32LE(buf, off) { return buf.readUInt32LE(off); }
function readUInt16LE(buf, off) { return buf.readUInt16LE(off); }

function cutWav(srcPath, startSec, endSec, destPath) {
  const buf = fs.readFileSync(srcPath);

  // Vérifier l'en-tête RIFF/WAVE
  if (buf.slice(0, 4).toString('ascii') !== 'RIFF') throw new Error(`Pas un fichier RIFF: ${srcPath}`);
  if (buf.slice(8, 12).toString('ascii') !== 'WAVE') throw new Error(`Pas un fichier WAVE: ${srcPath}`);

  // Parcourir les chunks pour trouver fmt et data
  let fmtChunk = null;
  let dataChunk = null; // { offset: début des données, size }
  let pos = 12;
  while (pos + 8 <= buf.length) {
    const chunkId = buf.slice(pos, pos + 4).toString('ascii');
    const chunkSize = readUInt32LE(buf, pos + 4);
    const chunkDataStart = pos + 8;
    if (chunkId === 'fmt ' && !fmtChunk) {
      fmtChunk = buf.slice(chunkDataStart, chunkDataStart + chunkSize);
    }
    if (chunkId === 'data') {
      dataChunk = { offset: chunkDataStart, size: chunkSize };
    }
    // Alignement sur 2 octets
    pos = chunkDataStart + chunkSize + (chunkSize % 2);
    if (fmtChunk && dataChunk) break;
  }

  if (!fmtChunk) throw new Error('Chunk fmt introuvable');
  if (!dataChunk) throw new Error('Chunk data introuvable');

  const audioFormat = readUInt16LE(fmtChunk, 0);
  const numChannels = readUInt16LE(fmtChunk, 2);
  const sampleRate = readUInt32LE(fmtChunk, 4);
  const byteRate = readUInt32LE(fmtChunk, 8);
  const blockAlign = readUInt16LE(fmtChunk, 12);
  const bitsPerSample = readUInt16LE(fmtChunk, 14);

  // Bornes en octets, alignées sur blockAlign
  const startByte = Math.floor((startSec * byteRate) / blockAlign) * blockAlign;
  const endByte = Math.ceil((endSec * byteRate) / blockAlign) * blockAlign;
  const dataStart = dataChunk.offset;
  const dataEnd = dataChunk.offset + dataChunk.size;

  const s = Math.min(Math.max(startByte, 0), dataEnd);
  const e = Math.min(Math.max(endByte, s + blockAlign), dataEnd);
  const sliceLen = e - s;

  // Construire le nouvel en-tête RIFF/WAVE
  const fmtSize = fmtChunk.length;
  const dataSize = sliceLen;
  const riffSize = 4 + 8 + fmtSize + 8 + dataSize; // WAVE + fmt chunk + data chunk
  const out = Buffer.alloc(12 + 8 + fmtSize + 8 + dataSize);

  let w = 0;
  out.write('RIFF', w, 4, 'ascii'); w += 4;
  out.writeUInt32LE(riffSize, w); w += 4;
  out.write('WAVE', w, 4, 'ascii'); w += 4;

  // fmt chunk
  out.write('fmt ', w, 4, 'ascii'); w += 4;
  out.writeUInt32LE(fmtSize, w); w += 4;
  fmtChunk.copy(out, w); w += fmtSize;

  // data chunk
  out.write('data', w, 4, 'ascii'); w += 4;
  out.writeUInt32LE(dataSize, w); w += 4;
  buf.copy(out, w, dataChunk.offset + s, dataChunk.offset + e); w += dataSize;

  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, out.slice(0, w));

  return {
    sampleRate, numChannels, bitsPerSample,
    startByte: s, endByte: e, bytes: sliceLen,
    durationSec: sliceLen / byteRate,
  };
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log(`Source: ${SRC}`);
  console.log(`Destination: ${OUT_DIR}/`);
  console.log();

  const results = [];
  for (const [acte, startSec, endSec] of ACTES) {
    const dest = path.join(OUT_DIR, `act${String(acte).padStart(2, '0')}.wav`);
    const info = cutWav(SRC, startSec, endSec, dest);
    results.push({ acte, startSec, endSec, ...info });
    console.log(
      `act${String(acte).padStart(2, '0').slice(-2)}.wav : ${startSec}s → ${endSec}s ` +
      `(${info.durationSec.toFixed(2)}s, ${info.bytes} octets, ${info.sampleRate}Hz, ${info.numChannels}ch)`
    );
  }

  const totalDur = results.reduce((a, b) => a + b.durationSec, 0);
  console.log();
  console.log(`10 segments audio écrits dans ${OUT_DIR}/ (durée totale ≈ ${totalDur.toFixed(2)}s).`);
}

main().catch((err) => {
  console.error('Erreur fatale:', err);
  process.exit(1);
});
