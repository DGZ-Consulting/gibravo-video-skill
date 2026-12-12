// Crea el proyecto HyperFrames de la pieza (film/) a partir de la plantilla, con la marca y la mascota del cliente.
//   node nuevo.mjs <pieza> [--forzar]
// Lee de guion.json: marca (ruta a marca.json), mascota {script, boca, reposo, prefijo, disco}, formato ("16:9" | "9:16"), duracion.
// No pisa un film/ que ya existe salvo con --forzar (perderías las escenas escritas a mano).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pieza } from "./_comun.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const P = pieza(process.argv[2]);
const forzar = process.argv.includes("--forzar");
const g = P.guion;
if (fs.existsSync(path.join(P.film, "index.html")) && !forzar) { console.error("film/ ya existe: usa --forzar para rehacerlo"); process.exit(1); }
const rel = (x) => (path.isAbsolute(x) ? x : path.join(P.raiz, x));

function copia(da, a) {
  fs.mkdirSync(a, { recursive: true });
  for (const f of fs.readdirSync(da)) {
    const s = path.join(da, f), d = path.join(a, f);
    if (fs.statSync(s).isDirectory()) copia(s, d); else fs.copyFileSync(s, d);
  }
}
copia(path.join(AQUI, "..", "plantilla"), P.film);

// marca
const marcaF = rel(g.marca);
const marca = JSON.parse(fs.readFileSync(marcaF, "utf8"));
const mdir = path.dirname(marcaF);
const v = marca.video || {};
const fontSrc = path.join(mdir, v.display_font || v.font);
const fontDst = "assets/fonts/" + path.basename(fontSrc);
fs.mkdirSync(path.join(P.film, "assets", "fonts"), { recursive: true });
fs.copyFileSync(fontSrc, path.join(P.film, fontDst));
fs.mkdirSync(path.join(P.film, "assets", "img"), { recursive: true });
const img = {};
// guion.motivo cambia el motivo de la marca (p. ej. la versión clara sobre fondo oscuro), relativo a la pieza
for (const [k, f] of Object.entries({ ...(marca.logos || {}), motivo: g.motivo || marca.motivo })) {
  if (!f) continue;
  const s = k === "motivo" && g.motivo ? rel(f) : path.join(mdir, f);
  if (!fs.existsSync(s)) continue;
  const d = `assets/img/${k}${path.extname(s)}`;
  fs.copyFileSync(s, path.join(P.film, d));
  img[k] = d;
}

// mascota
const m = g.mascota || {};
fs.copyFileSync(rel(m.script), path.join(P.film, "assets", "mascota.global.js"));
const cfg = { boca: m.boca || "volumen", reposo: m.reposo || "logo", prefijo: m.prefijo || "m", fps: 30 };
fs.writeFileSync(path.join(P.film, "assets", "config.js"), `// Generado por video-mascota/scripts/nuevo.mjs.\nwindow.__cfg=${JSON.stringify(cfg)};\n`);

// formato y variables de marca en la plantilla
const vert = g.formato === "9:16";
const [W, H] = vert ? [1080, 1920] : [1920, 1080];
const vars = {
  __W__: W, __H__: H, __RES__: vert ? "portrait" : "landscape", __DURATA__: g.duracion || 10, __LANG__: g.idioma || "it",
  __FONT__: fontDst, __FONDO__: v.deep || "#000", __ACENTO__: v.punch || "#fc0", __TESTO__: v.text || "#fff",
  __INK__: v.ink || "#000", __CARTA__: v.paper || "#fff", __MAIUSCOLE__: v.display_upper ? "uppercase" : "none",
  __MOTIVO__: img.motivo || "", __LOGO__: img.claro || img.oscuro || "", __DISCO__: m.disco === false ? "none" : "block",
  __TITOLO__: g.titulo || "",
};
for (const f of ["index.html", "compositions/escena-1.html"]) {
  const p = path.join(P.film, f);
  let s = fs.readFileSync(p, "utf8");
  for (const [k, val] of Object.entries(vars)) s = s.split(k).join(String(val));
  fs.writeFileSync(p, s);
}
console.log("ok", P.film, `${W}×${H}`, "mascota", cfg.boca, "· siguiente: node prepara-audio.mjs", process.argv[2]);
