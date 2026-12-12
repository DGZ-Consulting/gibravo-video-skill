// Música de fondo con Eleven Music (instrumental).
//   node musica.mjs <pieza> "<descripción en inglés>" [segundos]   → audio/musica.mp3 y guion.musica
// Pide unos segundos más que el vídeo: prepara-audio la corta y la funde.
import fs from "node:fs";
import path from "node:path";
import { pieza, claveEleven } from "./_comun.mjs";

const P = pieza(process.argv[2]);
const prompt = process.argv[3];
const seg = +(process.argv[4] || Math.ceil((P.guion.duracion || 60) + 8));
if (!prompt) { console.error('Falta la descripción: "Warm Andean-pop instrumental, 100 BPM, ... No vocals."'); process.exit(1); }
const r = await fetch("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192", {
  method: "POST",
  headers: { "xi-api-key": claveEleven(P.raiz), "Content-Type": "application/json" },
  body: JSON.stringify({ prompt, music_length_ms: seg * 1000, model_id: "music_v1", force_instrumental: true }),
});
if (!r.ok) { console.error(`${r.status}: ${(await r.text()).slice(0, 400)}`); process.exit(1); }
fs.mkdirSync(P.audio, { recursive: true });
fs.writeFileSync(path.join(P.audio, "musica.mp3"), Buffer.from(await r.arrayBuffer()));
P.guion.musica = "audio/musica.mp3";
P.guardaGuion(P.guion);
console.log("ok audio/musica.mp3", seg, "s");
