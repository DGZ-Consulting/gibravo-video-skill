#!/usr/bin/env node
// Copia a este repo lo que viene de fuera. Solo lo usa DGZ Consulting (Mirko), en su PC o en la MacBook:
//   - el código de sus skills motion-marca y video-mascota (repo privado skills-claude);
//   - la marca de GiBravo (repo gibravo-supabase: public/branding, la fuente y las plantillas de branding-motion/reel).
//
//   node herramientas/sincronizar.mjs [--skills <carpeta Skills-Claude>] [--gibravo <carpeta gibravo-supabase>]
//
// No cambies a mano lo que este script copia: cambia el original y vuelve a ejecutarlo.
// Lo que se escribe a mano aquí: SKILL.md, las GUIA.md, MARCA.md, references/pinino.md, las plantillas de prueba
// y los ejemplos. marca.json se reescribe: colores y web del original, rutas y WhatsApp de este paquete.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SK = path.join(REPO, "video-gibravo");
const arg = (n, def) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : def);
const SKILLS = path.resolve(arg("--skills", "D:/Projects/MirkoDominguez/Skills-Claude"));
const GIBRAVO = path.resolve(arg("--gibravo", "D:/Projects/JhoselinAlva/gibravo-supabase"));

for (const [nombre, dir] of [["Skills-Claude", SKILLS], ["gibravo-supabase", GIBRAVO]]) {
  if (!fs.existsSync(dir)) { console.error(`No encuentro ${nombre} en ${dir}. Pásalo con --skills / --gibravo.`); process.exit(1); }
}

const cambios = [];
const faltan = [];
const rel = (f) => path.relative(REPO, f).split(path.sep).join("/");

/** Copia un archivo si cambió. `transforma` recibe el texto (solo para archivos de texto). */
function copia(origen, destino, transforma) {
  if (!fs.existsSync(origen)) { faltan.push(origen); return; }
  let datos = fs.readFileSync(origen);
  if (transforma) datos = Buffer.from(transforma(datos.toString("utf8")), "utf8");
  if (fs.existsSync(destino) && fs.readFileSync(destino).equals(datos)) return;
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, datos);
  cambios.push(rel(destino));
}
/** Copia todos los archivos de una carpeta (recursivo) que cumplan el filtro. */
function copiaCarpeta(origen, destino, filtro = () => true) {
  if (!fs.existsSync(origen)) { faltan.push(origen); return; }
  for (const f of fs.readdirSync(origen)) {
    const o = path.join(origen, f);
    if (fs.statSync(o).isDirectory()) copiaCarpeta(o, path.join(destino, f), filtro);
    else if (filtro(f)) copia(o, path.join(destino, f));
  }
}

// 1. motion-marca: scripts, plantillas genéricas y reglas.
const MM = path.join(SKILLS, "motion-marca");
copiaCarpeta(path.join(MM, "scripts"), path.join(SK, "motion", "scripts"), (f) => f.endsWith(".mjs"));
copiaCarpeta(path.join(MM, "plantillas"), path.join(SK, "motion", "plantillas"), (f) => f.endsWith(".mjs"));
for (const f of ["reglas.md", "marca.md"]) copia(path.join(MM, "references", f), path.join(SK, "motion", "references", f));

// 2. Plantillas propias de GiBravo (branding-motion/reel/plantillas). En el original importan lib.mjs con la
//    ruta absoluta de la skill en la PC de Mirko; aquí, con rutas relativas dentro del paquete.
const relativas = (s) =>
  s.replace(/file:\/\/\/[^"']*?\/motion-marca\/scripts\/([\w.-]+\.mjs)/g, "../scripts/$1")
    .replace(/file:\/\/\/[^"']*?\/motion-marca\/plantillas\/([\w.-]+\.mjs)/g, "./$1")
    .replace(/Uso: (?:en el pieza\.json, )?"plantilla" con la ruta absoluta(?: a este archivo)? sin \.mjs/g, 'Uso: "plantilla" con el nombre de este archivo sin .mjs');
for (const f of fs.readdirSync(path.join(GIBRAVO, "branding-motion", "reel", "plantillas")).filter((f) => f.endsWith(".mjs"))) {
  copia(path.join(GIBRAVO, "branding-motion", "reel", "plantillas", f), path.join(SK, "motion", "plantillas", f), relativas);
}

// 3. video-mascota: scripts, plantilla del film y guía del guion.
const VM = path.join(SKILLS, "video-mascota");
copiaCarpeta(path.join(VM, "scripts"), path.join(SK, "mascota", "scripts"), (f) => f.endsWith(".mjs"));
// drop1.ogg no lo usa la plantilla y no consta su licencia: no se publica.
copiaCarpeta(path.join(VM, "plantilla"), path.join(SK, "mascota", "plantilla"), (f) => f !== "drop1.ogg");
copia(path.join(VM, "references", "guion.md"), path.join(SK, "mascota", "references", "guion.md"));

// 4. Marca de GiBravo.
const PB = path.join(GIBRAVO, "public", "branding");
const M = path.join(SK, "marca");
for (const f of ["gibravo-logo-colore.svg", "gibravo-logo-bianco.svg", "gibravo-simbolo-colore.svg", "gibravo-simbolo-bianco.svg"]) {
  copia(path.join(PB, "logos", f), path.join(M, "logos", f));
}
for (const f of ["motivo-blu.svg", "motivo-bianco.svg", "motivo-arancione.svg"]) copia(path.join(PB, "motivo", f), path.join(M, "motivo", f));
for (const f of ["figtree.woff2", "figtree-OFL.txt"]) copia(path.join(GIBRAVO, "public", "fonts", "tour-document", f), path.join(M, "fuentes", f));
copia(path.join(PB, "pinino", "pinino.global.js"), path.join(M, "pinino", "pinino.global.js"));
copiaCarpeta(path.join(PB, "pinino"), path.join(M, "pinino", "pose"), (f) => /^pinino-.*\.png$/.test(f));
copiaCarpeta(path.join(PB, "icone", "duo"), path.join(M, "icone", "duo"), (f) => f.endsWith(".svg"));
copiaCarpeta(path.join(PB, "icone", "linea"), path.join(M, "icone", "linea"), (f) => f.endsWith(".svg"));

// 5. marca.json: colores y web del original (branding-motion/reel/marca.json); rutas de este paquete.
//    WhatsApp: el del original si lo tiene; si no, el que ya tenga este paquete.
const origen = JSON.parse(fs.readFileSync(path.join(GIBRAVO, "branding-motion", "reel", "marca.json"), "utf8"));
const destinoF = path.join(M, "marca.json");
const actual = fs.existsSync(destinoF) ? JSON.parse(fs.readFileSync(destinoF, "utf8")) : {};
const ctaActual = actual.cta || {};
const marca = {
  cliente: origen.cliente,
  nota: "Kit di marca per i video di GiBravo Travel. Generato da herramientas/sincronizar.mjs: colori dalla guida /branding, percorsi di questo pacchetto.",
  video: { ...origen.video, font: "fuentes/figtree.woff2", display_font: "fuentes/figtree.woff2" },
  logos: { oscuro: "logos/gibravo-logo-bianco.svg", claro: "logos/gibravo-logo-colore.svg", isotipo: "logos/gibravo-simbolo-colore.svg" },
  motivo: "motivo/motivo-blu.svg",
  mascota: { nombre: "Pinino", script: "pinino/pinino.global.js" },
  cta: {
    web: origen.cta?.web || ctaActual.web || "",
    whatsapp: origen.cta?.whatsapp || ctaActual.whatsapp || "",
    url_whatsapp: origen.cta?.url_whatsapp || ctaActual.url_whatsapp || "",
  },
};
const texto = JSON.stringify(marca, null, 2) + "\n";
if (!fs.existsSync(destinoF) || fs.readFileSync(destinoF, "utf8") !== texto) {
  fs.mkdirSync(M, { recursive: true });
  fs.writeFileSync(destinoF, texto);
  cambios.push(rel(destinoF));
}

console.log(cambios.length ? `Actualizado (${cambios.length}):\n  ${cambios.join("\n  ")}` : "Sin cambios.");
if (faltan.length) console.log(`\nNo encontrado en el origen (revisa si cambió de nombre):\n  ${faltan.join("\n  ")}`);
if (!marca.cta.whatsapp) console.log("\nAviso: marca.json no tiene WhatsApp. Ponlo en cta.whatsapp y cta.url_whatsapp.");
try {
  const estado = execFileSync("git", ["-C", REPO, "status", "--short"], { encoding: "utf8" }).trim();
  if (estado) console.log(`\nEstado del repo:\n${estado}`);
} catch {}
console.log("\nAntes de subir: node herramientas/probar.mjs (este repo es público: nada privado).");
