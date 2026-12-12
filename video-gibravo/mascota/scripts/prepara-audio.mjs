// Prepara el audio del film: boca de la mascota por fotograma, voz en film/assets/voce, música bajo la voz
// y las etiquetas <audio> de la voz en film/index.html (entre <!-- voz:inicio --> y <!-- voz:fin -->).
//   node prepara-audio.mjs <pieza>
// Cada escena del guion entra en el segundo escenas[].inicio. Imprime cuándo empieza cada palabra (segundos del film):
// con esos tiempos se mueven las escenas.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pieza, FPS, r2, textoPantalla } from "./_comun.mjs";
import { lineaDeBocas, bocaEn } from "./labios.mjs";

const P = pieza(process.argv[2]);
const g = P.guion;
const timing = JSON.parse(fs.readFileSync(path.join(P.audio, "timing.json"), "utf8"));
const DURATA = g.duracion;
const formas = (g.mascota?.boca || "volumen") === "formas";
const reposo = g.mascota?.reposo || "logo";
const A = path.join(P.film, "assets");
fs.mkdirSync(path.join(A, "voce"), { recursive: true });
fs.mkdirSync(path.join(A, "audio"), { recursive: true });

const bocca = new Array(Math.ceil(DURATA * FPS)).fill(formas ? reposo : 0);
const voce = [];
const tags = [];
for (const e of g.escenas) {
  const t = timing[e.id];
  if (!t) { console.error(`Sin voz para ${e.id}: corre voz.mjs`); process.exit(1); }
  if (typeof e.inicio !== "number") { console.error(`Falta escenas[].inicio en ${e.id}`); process.exit(1); }
  fs.copyFileSync(path.join(P.audio, `vo-${e.id}.mp3`), path.join(A, "voce", `vo-${e.id}.mp3`));
  const f0 = Math.round(e.inicio * FPS);
  if (formas) {
    const claves = lineaDeBocas(t.palabras);
    for (let f = 0; f * (1000 / FPS) <= t.dur * 1000; f++) if (f0 + f < bocca.length) bocca[f0 + f] = bocaEn(claves, f * (1000 / FPS));
  } else {
    const vol = JSON.parse(fs.readFileSync(path.join(P.audio, `volumen-${e.id}.json`), "utf8"));
    vol.forEach((x, i) => { if (f0 + i < bocca.length) bocca[f0 + i] = x; });
  }
  voce.push([e.inicio, r2(e.inicio + t.dur)]);
  tags.push(`      <audio id="vo-${e.id}" class="clip" src="assets/voce/vo-${e.id}.mp3" data-start="${e.inicio}" data-duration="${t.dur}" data-volume="1" data-track-index="10"></audio>`);
  console.log(`\n${e.id} (${e.inicio}–${r2(e.inicio + t.dur)} s)`);
  console.log("  " + t.palabras.map((p) => `${r2(e.inicio + p.offsetMs / 1000)} ${textoPantalla(p.word, g.voz?.pronuncia)}`).join(" · "));
}
const fin = voce.at(-1)?.[1] || 0;
if (fin > DURATA) console.warn(`\nOjo: la voz acaba en ${fin} s y el film dura ${DURATA} s`);
fs.writeFileSync(path.join(A, "bocca.js"), `// Generado por video-mascota/scripts/prepara-audio.mjs: no editar a mano.\nwindow.__bocca=${JSON.stringify(bocca)};\nwindow.__voce=${JSON.stringify(voce)};\n`);

// música abajo cuando habla (sidechain con la voz montada), con fundidos
if (g.musica) {
  const ingressi = [], filtri = [];
  g.escenas.forEach((e, i) => {
    ingressi.push("-i", path.join(P.audio, `vo-${e.id}.mp3`));
    const ms = Math.round(e.inicio * 1000);
    filtri.push(`[${i + 1}:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay=${ms}|${ms}[v${i}]`);
  });
  const n = g.escenas.length;
  const vol = g.volumenMusica ?? 0.55;
  const grafo = filtri.join(";") +
    `;${g.escenas.map((_, i) => `[v${i}]`).join("")}amix=inputs=${n}:normalize=0:duration=longest,apad=whole_dur=${DURATA}[voce]` +
    `;[0:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=0:${DURATA},volume=${vol},afade=t=in:d=0.8,afade=t=out:st=${Math.max(0, DURATA - 3)}:d=3[mus]` +
    `;[mus][voce]sidechaincompress=threshold=0.02:ratio=8:attack=30:release=450:makeup=1[out]`;
  const src = path.isAbsolute(g.musica) ? g.musica : path.join(P.raiz, g.musica);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", src, ...ingressi, "-filter_complex", grafo, "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "192k", path.join(A, "audio", "musica-duck.mp3")]);
  tags.push(`      <audio id="musica" class="clip" src="assets/audio/musica-duck.mp3" data-start="0" data-duration="${DURATA}" data-volume="1" data-track-index="11"></audio>`);
}

const ix = path.join(P.film, "index.html");
let html = fs.readFileSync(ix, "utf8");
const a = html.indexOf("<!-- voz:inicio -->"), b = html.indexOf("<!-- voz:fin -->");
if (a < 0 || b < 0) { console.error("index.html sin marcas <!-- voz:inicio --> / <!-- voz:fin -->"); process.exit(1); }
html = html.slice(0, a) + "<!-- voz:inicio -->\n" + tags.join("\n") + "\n      " + html.slice(b);
fs.writeFileSync(ix, html);
console.log("\nok bocca.js", formas ? "(formas)" : "(volumen)", voce.length, "tramos de voz", g.musica ? "· música bajo la voz" : "· sin música");
