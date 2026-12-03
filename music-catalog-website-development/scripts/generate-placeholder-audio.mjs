// Генерирует /public/audio/placeholder.wav — тихую зацикленную демо-мелодию,
// которая играет, пока для трека не загружен реальный MP3.
// Запуск: node scripts/generate-placeholder-audio.mjs
import { writeFileSync, mkdirSync } from "node:fs";

const SAMPLE_RATE = 16000;
const SECONDS = 8;
const N = SAMPLE_RATE * SECONDS;
const buf = new Float32Array(N);

// Пентатоника ля-минор, одна нота в секунду
const notes = [220, 261.63, 329.63, 392, 440, 392, 329.63, 261.63];

notes.forEach((freq, i) => {
  const start = i * SAMPLE_RATE;
  const len = Math.floor(SAMPLE_RATE * 2.2); // хвост перекрывает следующие ноты и «переползает» через границу цикла
  for (let k = 0; k < len; k++) {
    const t = k / SAMPLE_RATE;
    const env = Math.min(1, k / 160) * Math.exp(-t * 2.6);
    const s = Math.sin(2 * Math.PI * freq * t) + 0.35 * Math.sin(2 * Math.PI * freq * 2 * t) + 0.12 * Math.sin(2 * Math.PI * freq * 3 * t);
    buf[(start + k) % N] += 0.16 * env * s;
  }
});

// Мягкий низкий пэд (целое число периодов на 8 секунд — цикл без щелчка)
for (let k = 0; k < N; k++) {
  const t = k / SAMPLE_RATE;
  buf[k] += 0.05 * Math.sin(2 * Math.PI * 110 * t) + 0.03 * Math.sin(2 * Math.PI * 165 * t);
}

const pcm = Buffer.alloc(N * 2);
for (let i = 0; i < N; i++) {
  const v = Math.max(-1, Math.min(1, buf[i]));
  pcm.writeInt16LE(Math.round(v * 32767 * 0.8), i * 2);
}

const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + pcm.length, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(1, 22);
header.writeUInt32LE(SAMPLE_RATE, 24);
header.writeUInt32LE(SAMPLE_RATE * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(pcm.length, 40);

mkdirSync("public/audio", { recursive: true });
writeFileSync("public/audio/placeholder.wav", Buffer.concat([header, pcm]));
console.log("public/audio/placeholder.wav written", header.length + pcm.length, "bytes");
