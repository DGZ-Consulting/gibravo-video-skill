#!/usr/bin/env node
// Prueba que todo funciona en este ordenador: un reel de motion y, si hay clave de ElevenLabs, Pinino hablando.
//
//   node herramientas/probar.mjs [--carpeta C:\GiBravo-Video] [--pinino | --sin-pinino]
//
// Deja los vídeos en <carpeta>\prueba\ (se borra y se rehace en cada prueba). No publica ni sube nada.
// La prueba de Pinino gasta unos pocos créditos de ElevenLabs (una frase de 4 s y su transcripción).
// Sin --pinino ni --sin-pinino, Pinino se prueba solo si hay ELEVENLABS_API_KEY en el entorno o en <carpeta>\.env.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SK = path.join(REPO, "video-gibravo");
const arg = (n, def) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : def);
const CARPETA = path.resolve(arg("--carpeta", "C:/GiBravo-Video"));
const PRUEBA = path.join(CARPETA, "prueba");
const HF = "hyperframes@0.10.15";
const barra = (p) => p.split(path.sep).join("/");
const MARCA = barra(path.join(SK, "marca", "marca.json"));

const hayClave = () => {
  if (process.env.ELEVENLABS_API_KEY) return true;
  try { return /^ELEVENLABS_API_KEY=[ \t]*"?[^"\s]+/m.test(fs.readFileSync(path.join(CARPETA, ".env"), "utf8")); } catch { return false; }
};
const conPinino = process.argv.includes("--pinino") || (!process.argv.includes("--sin-pinino") && hayClave());

/** Ejecuta un comando, muestra su salida y devuelve true si acabó bien. */
function corre(titulo, cmd, args, cwd) {
  console.log(`\n· ${titulo}`);
  const r = spawnSync(cmd, args, { cwd, stdio: "inherit", shell: cmd === "npx" });
  return r.status === 0;
}
const node = (titulo, script, args, cwd) => corre(titulo, process.execPath, [script, ...args], cwd);

fs.rmSync(PRUEBA, { recursive: true, force: true });
const resultado = [];

// 1. Reel de motion (sin voz): plantilla «prueba», 6 s, 9:16.
{
  const dir = path.join(PRUEBA, "motion");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "pieza.json"), JSON.stringify({
    id: "prueba-motion", marca: MARCA, plantilla: "prueba", formatos: ["9x16"], sonido: true,
    datos: { etiqueta: "Prova", titulo1: "Tutto", titulo2: "pronto!", cta: "I video\nfunzionano", aviso: "Prova" },
  }, null, 2));
  node("Motion: reel de prueba (la primera vez descarga HyperFrames y Chrome: puede tardar unos minutos)",
    path.join(SK, "motion", "scripts", "crear.mjs"), ["pieza.json", "--render", "--trabajo", "trabajo", "--salida", "entrega"], dir);
  const mp4 = path.join(dir, "entrega", "prueba-motion-9x16.mp4");
  resultado.push([fs.existsSync(mp4), "Motion (reel 9:16)", mp4]);
}

// 2. Pinino hablando: una frase en italiano, film 16:9 de 6–7 s.
if (conPinino) {
  const dir = path.join(PRUEBA, "pinino");
  const S = path.join(SK, "mascota", "scripts");
  fs.mkdirSync(dir, { recursive: true });
  const guion = {
    titulo: "Prova Pinino", idioma: "it", formato: "16:9", duracion: 7, marca: MARCA,
    mascota: { script: barra(path.join(SK, "marca", "pinino", "pinino.global.js")), boca: "volumen", reposo: "logo", disco: true },
    voz: { id: "8mQJDXosjyYXn4Apz2Lz", nombre: "Pinino", modelo: "eleven_v3", pronuncia: { GiBravo: "Gibravo" } },
    escenas: [{ id: "ciao", inicio: 0.6, texto: "[excited] Ciao! Sono Pinino, di GiBravo. Tutto pronto per i tuoi video!" }],
  };
  const gf = path.join(dir, "guion.json");
  fs.writeFileSync(gf, JSON.stringify(guion, null, 2));
  const mp4 = path.join(dir, "entrega", "prueba-pinino.mp4");
  let ok = node("Pinino: voz (ElevenLabs)", path.join(S, "voz.mjs"), ["."], dir)
    && node("Pinino: transcripción de control (mira cómo sale «GiBravo»; el oído de una persona manda)", path.join(S, "escucha.mjs"), [".", "--lang", "it"], dir);
  if (ok) {
    const t = JSON.parse(fs.readFileSync(path.join(dir, "audio", "timing.json"), "utf8"));
    guion.duracion = Math.ceil((0.6 + t.ciao.dur + 1.5) * 2) / 2;
    fs.writeFileSync(gf, JSON.stringify(guion, null, 2));
    ok = node("Pinino: proyecto", path.join(S, "nuevo.mjs"), ["."], dir);
  }
  if (ok) {
    // Escena de prueba: textos propios y fondo blanco (Pinino grande no se ve sobre el azul de la marca).
    const m = JSON.parse(fs.readFileSync(MARCA, "utf8")).video;
    const ef = path.join(dir, "film", "compositions", "escena-1.html");
    let s = fs.readFileSync(ef, "utf8");
    const cambios = [
      [">Etiqueta<", ">Prova<"], [">Primera línea<", ">Ciao<"], [">segunda línea<", ">Marco!<"],
      [`background:${m.deep};font-family`, `background:${m.paper};font-family`],
      [`sans-serif;color:${m.text}}`, `sans-serif;color:${m.ink}}`],
      ["opacity:0.14}", "opacity:0;display:none}"],
    ];
    for (const [a, b] of cambios) {
      if (!s.includes(a)) console.warn(`  aviso: la plantilla del film cambió, no encuentro «${a}»`);
      s = s.split(a).join(b);
    }
    fs.writeFileSync(ef, s);
    ok = node("Pinino: audio del film", path.join(S, "prepara-audio.mjs"), ["."], dir)
      && corre("Pinino: check de HyperFrames", "npx", ["--yes", HF, "check"], path.join(dir, "film"))
      && corre("Pinino: render", "npx", ["--yes", HF, "render", "--output", "../entrega/prueba-pinino.mp4"], path.join(dir, "film"));
  }
  resultado.push([ok && fs.existsSync(mp4), "Pinino (voz y render 16:9)", mp4]);
} else {
  resultado.push([null, "Pinino", "no probado: falta ELEVENLABS_API_KEY en " + path.join(CARPETA, ".env")]);
}

console.log("\n== Resultado");
for (const [ok, que, donde] of resultado) console.log(`${ok === null ? "–" : ok ? "✔" : "✖"} ${que}: ${donde}`);
console.log(`\nPara verlos: explorer "${PRUEBA}"`);
process.exit(resultado.some(([ok]) => ok === false) ? 1 : 0);
