// Comprueba la voz: transcribe cada audio/vo-*.mp3 con ElevenLabs Scribe y lo imprime al lado del guion.
//   node escucha.mjs <pieza> [--lang es|it]
// Sirve para ver si dijo bien la marca y los nombres. Con --lang se fuerza el idioma de la transcripción:
// en italiano «Chola» se escribe «Ciola» si sonó con ch española, y «Chola» si sonó «Kola»; en español al revés.
import fs from "node:fs";
import path from "node:path";
import { pieza, claveEleven } from "./_comun.mjs";

const P = pieza(process.argv[2]);
const li = process.argv.indexOf("--lang");
const lang = li > 0 ? process.argv[li + 1] : null;
const KEY = claveEleven(P.raiz);
for (const e of P.guion.escenas) {
  const f = path.join(P.audio, `vo-${e.id}.mp3`);
  if (!fs.existsSync(f)) continue;
  const fd = new FormData();
  fd.append("model_id", "scribe_v1");
  if (lang) fd.append("language_code", lang);
  fd.append("file", new Blob([fs.readFileSync(f)]), path.basename(f));
  const r = await fetch("https://api.elevenlabs.io/v1/speech-to-text", { method: "POST", headers: { "xi-api-key": KEY }, body: fd });
  const j = await r.json();
  console.log(`${e.id}\n  guion: ${e.texto.replace(/\[[^\]]*\]\s*/g, "")}\n  oído:  ${j.text ?? JSON.stringify(j).slice(0, 200)}`);
}
