// Cosas comunes de los scripts de video-mascota: rutas de la pieza, clave de ElevenLabs y ffmpeg.
// La clave nunca se imprime.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const FPS = 30;
export const r2 = (x) => Math.round(x * 100) / 100;

/** Carpeta de la pieza (donde está guion.json) y sus rutas. */
export function pieza(dir) {
  if (!dir) { console.error("Uso: node <script> <carpeta-de-la-pieza> [...]"); process.exit(1); }
  const raiz = path.resolve(dir);
  const g = path.join(raiz, "guion.json");
  if (!fs.existsSync(g)) { console.error(`No hay guion.json en ${raiz}`); process.exit(1); }
  const guion = JSON.parse(fs.readFileSync(g, "utf8"));
  return {
    raiz, guion,
    audio: path.join(raiz, "audio"),
    film: path.join(raiz, "film"),
    guardaGuion: (x) => fs.writeFileSync(g, JSON.stringify(x, null, 2) + "\n"),
  };
}

/**
 * ELEVENLABS_API_KEY: variable de entorno; luego .env/.env.local subiendo desde la pieza (el proyecto del cliente);
 * luego subiendo desde esta skill (Skills-Claude/.env en la PC, Editor-Videos-Claude/.env en la MacBook);
 * luego las rutas fijas de la PC.
 */
export function claveEleven(desde) {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY;
  const fuentes = [];
  for (const inicio of [path.resolve(desde), path.dirname(fileURLToPath(import.meta.url))]) {
    let d = inicio;
    for (let i = 0; i < 8; i++) { fuentes.push(path.join(d, ".env.local"), path.join(d, ".env")); const p = path.dirname(d); if (p === d) break; d = p; }
  }
  fuentes.push("D:/Projects/MirkoDominguez/Editor-Videos-Claude/.env", "D:/Projects/MirkoDominguez/Skills-Claude/.env");
  for (const f of fuentes) {
    try { const m = fs.readFileSync(f, "utf8").match(/^ELEVENLABS_API_KEY=\s*"?([^"\r\n]+)"?/m); if (m) return m[1]; } catch {}
  }
  console.error("ELEVENLABS_API_KEY no encontrada: ponla en el .env del proyecto del cliente (nunca en Git). En la MacBook vale también Editor-Videos-Claude/.env");
  process.exit(1);
}

export const duracion = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString();

/** Apertura de la boca por fotograma (0–1) a partir del volumen de la voz. */
export function volumenPorFotograma(f) {
  const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
  const n = pcm.length / 2, per = 16000 / FPS, out = [];
  for (let i = 0; i * per < n; i++) {
    let s = 0, c = 0;
    for (let k = Math.floor(i * per); k < Math.min(n, Math.floor((i + 1) * per)); k++) { const v = pcm.readInt16LE(k * 2) / 32768; s += v * v; c++; }
    out.push(Math.sqrt(s / Math.max(1, c)));
  }
  const top = [...out].sort((a, b) => a - b)[Math.floor(out.length * 0.95)] || 1;
  return out.map((v) => { const x = Math.min(1, v / top); return x < 0.12 ? 0 : +Math.pow(x, 0.8).toFixed(2); });
}

/** Texto que lee el TTS: aplica guion.voz.pronuncia ({"en pantalla": "como suena"}). */
export function textoTTS(texto, pronuncia = {}) {
  let t = texto;
  for (const [a, b] of Object.entries(pronuncia)) t = t.split(a).join(b);
  return t;
}
/** Al revés, para subtítulos: palabra del TTS → como se escribe en pantalla. */
export function textoPantalla(texto, pronuncia = {}) {
  let t = texto;
  for (const [a, b] of Object.entries(pronuncia)) t = t.split(b).join(a);
  return t;
}
