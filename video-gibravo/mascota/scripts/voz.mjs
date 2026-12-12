// Voz de la mascota con ElevenLabs (con tiempos por letra).
//   node voz.mjs <pieza> [id ...]   → audio/vo-<id>.mp3, audio/timing.json y audio/volumen-<id>.json
// Lee guion.json: voz.id, voz.modelo (eleven_v3 por defecto), voz.ajustes, voz.pronuncia y escenas[{id, texto}].
// Las indicaciones entre corchetes ([excited], [warmly]...) dan la emoción y no se pronuncian.
import fs from "node:fs";
import path from "node:path";
import { pieza, claveEleven, duracion, volumenPorFotograma, textoTTS } from "./_comun.mjs";

const P = pieza(process.argv[2]);
const solo = process.argv.slice(3);
const KEY = claveEleven(P.raiz);
const voz = P.guion.voz || {};
if (!voz.id) { console.error("Falta voz.id en guion.json"); process.exit(1); }
const MODELO = voz.modelo || "eleven_v3";
const AJUSTES = voz.ajustes || { stability: 0.5, similarity_boost: 0.8, style: 0.6, use_speaker_boost: true };
fs.mkdirSync(P.audio, { recursive: true });
const tf = path.join(P.audio, "timing.json");
const timing = fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf, "utf8")) : {};

for (const [i, e] of P.guion.escenas.entries()) {
  if (solo.length && !solo.includes(e.id)) continue;
  const texto = textoTTS(e.texto, voz.pronuncia);
  const body = { text: texto, model_id: MODELO, voice_settings: AJUSTES };
  if (MODELO !== "eleven_v3") { // v3 no acepta texto anterior y siguiente
    const prev = P.guion.escenas[i - 1], next = P.guion.escenas[i + 1];
    if (prev) body.previous_text = textoTTS(prev.texto, voz.pronuncia);
    if (next) body.next_text = textoTTS(next.texto, voz.pronuncia);
  }
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voz.id}/with-timestamps?output_format=mp3_44100_192`, {
    method: "POST", headers: { "xi-api-key": KEY, "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  if (!r.ok) { console.error(`${r.status} ${e.id}: ${(await r.text()).slice(0, 300)}`); process.exit(1); }
  const j = await r.json();
  const f = path.join(P.audio, `vo-${e.id}.mp3`);
  fs.writeFileSync(f, Buffer.from(j.audio_base64, "base64"));
  const a = j.alignment;
  // palabras con inicio y fin (sin las indicaciones [..])
  const palabras = [];
  let cur = null;
  a.characters.forEach((ch, k) => {
    if (/\s/.test(ch)) { if (cur) palabras.push(cur); cur = null; return; }
    if (!cur) cur = { word: "", ini: a.character_start_times_seconds[k], fin: 0 };
    cur.word += ch; cur.fin = a.character_end_times_seconds[k];
  });
  if (cur) palabras.push(cur);
  const limpias = palabras.filter((p) => !/^\[.*\]$/.test(p.word) && !/^\[|\]$/.test(p.word));
  const fine = a.character_end_times_seconds.at(-1);
  const len = duracion(f);
  timing[e.id] = {
    dur: +Math.min(len, fine + 0.15).toFixed(3),
    archivo: len,
    palabras: limpias.map((p) => ({ word: p.word, offsetMs: Math.round(p.ini * 1000), durationMs: Math.max(1, Math.round((p.fin - p.ini) * 1000)) })),
  };
  fs.writeFileSync(path.join(P.audio, `volumen-${e.id}.json`), JSON.stringify(volumenPorFotograma(f)));
  console.log(e.id, timing[e.id].dur.toFixed(2), "s");
}
fs.writeFileSync(tf, JSON.stringify(timing, null, 1));
