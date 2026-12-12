#!/usr/bin/env node
/**
 * motion-marca · crea (y renderiza) piezas animadas de una marca.
 *
 *   node crear.mjs <pieza.json> [más.json…] [--render] [--jpg] [--trabajo <dir>] [--salida <dir>]
 *
 * pieza.json  { "id", "marca": "ruta a marca.json", "plantilla", "formatos": ["9x16","4x5","1x1"], "datos": {…} }
 *             También vale un array de piezas en un mismo archivo (lote).
 * --render    Verifica con `hyperframes check` y renderiza MP4 en --salida.
 * --jpg       Además saca el flyer estático (fotograma del momento clave), al doble si el formato lo permite.
 * --trabajo   Carpeta de los proyectos HyperFrames generados (por defecto ./motion-trabajo). No se entrega.
 * --salida    Carpeta de entregables (por defecto ./motion-salida).
 *
 * Sale con código 1 si el verificador da algún error: una pieza con errores no se renderiza.
 */
import { readFileSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";
import { leerMarca, armar, FORMATOS } from "./lib.mjs";

const AQUI = dirname(fileURLToPath(import.meta.url));
const HF = "hyperframes@0.8.185";
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const valor = (n, def) => (args.includes(n) ? args[args.indexOf(n) + 1] : def);
const archivos = args.filter((a, i) => !a.startsWith("--") && !["--trabajo", "--salida"].includes(args[i - 1]));
if (!archivos.length) {
  console.error("Uso: node crear.mjs <pieza.json> [--render] [--jpg] [--trabajo dir] [--salida dir]");
  process.exit(2);
}
const trabajo = resolve(valor("--trabajo", "motion-trabajo"));
const salida = resolve(valor("--salida", "motion-salida"));
const npx = (a, cwd) => spawnSync("npx", ["--yes", HF, ...a], { cwd, encoding: "utf8", shell: true, maxBuffer: 64 * 1024 * 1024 });

let fallos = 0;
for (const archivo of archivos) {
  const base = dirname(resolve(archivo));
  const contenido = JSON.parse(readFileSync(archivo, "utf8"));
  for (const pieza of Array.isArray(contenido) ? contenido : [contenido]) {
    for (const campo of ["id", "marca", "plantilla", "datos"]) if (!pieza[campo]) throw new Error(`${archivo}: a la pieza le falta "${campo}"`);
    const rutaPlantilla = resolve(AQUI, "../plantillas", `${pieza.plantilla}.mjs`);
    if (!existsSync(rutaPlantilla)) throw new Error(`${archivo}: no existe la plantilla "${pieza.plantilla}"`);
    const plantilla = await import(pathToFileURL(rutaPlantilla).href);
    const marca = leerMarca(resolve(base, pieza.marca));
    marca.avisos.forEach((a) => console.warn(`  aviso de marca: ${a}`));
    // Rutas de iconos relativas al pieza.json.
    for (const det of pieza.datos.detalles ?? []) if (det.icono) det.icono = resolve(base, det.icono);

    for (const fmt of pieza.formatos ?? Object.keys(FORMATOS)) {
      const p = armar({ marca, pieza, plantilla, fmt, dirSalida: trabajo });
      console.log(`${p.id}  ${p.dur} s${p.sinSonido.length ? `  (sin sonido: faltan ${p.sinSonido.join(", ")})` : ""}`);
      if (!flag("--render")) continue;

      const check = npx(["check", p.nombre, "--json"], trabajo);
      let informe;
      try {
        informe = JSON.parse(check.stdout.slice(check.stdout.indexOf("{")));
      } catch {
        console.error(`  check no devolvió JSON:\n${(check.stdout + check.stderr).slice(-600)}`);
        fallos++;
        continue;
      }
      const errores = [];
      (function busca(o) {
        if (!o || typeof o !== "object") return;
        if (Array.isArray(o.findings)) for (const f of o.findings) if (f.severity === "error") errores.push(`${f.code}: ${f.message}${f.text ? ` «${f.text}»` : ""}`);
        for (const k in o) busca(o[k]);
      })(informe);
      if (errores.length) {
        console.error(`  ✖ ${errores.length} error(es), no se renderiza:\n    ${[...new Set(errores)].join("\n    ")}`);
        fallos++;
        continue;
      }

      mkdirSync(salida, { recursive: true });
      const mp4 = resolve(salida, `${p.id}.mp4`);
      const r = npx(["render", p.nombre, "-o", `"${mp4}"`], trabajo);
      if (!existsSync(mp4)) {
        console.error(`  ✖ render falló:\n${(r.stdout + r.stderr).slice(-600)}`);
        fallos++;
        continue;
      }
      console.log(`  ✔ ${mp4}`);

      if (flag("--jpg")) {
        // Flyer estático: mismo diseño, fotograma del momento clave. Al doble donde HyperFrames tiene preajuste 4k.
        const jpg = resolve(salida, `${p.id}.jpg`);
        let fuente = mp4;
        const tmp = resolve(trabajo, `${p.id}-4k.mp4`);
        if (p.res4k) {
          npx(["render", p.nombre, "--resolution", p.res4k, "-q", "delivery", "-o", `"${tmp}"`], trabajo);
          if (existsSync(tmp)) fuente = tmp;
        }
        execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", String(p.posterAt), "-i", fuente, "-frames:v", "1", "-q:v", "1", "-pix_fmt", "yuvj444p", jpg]);
        if (existsSync(tmp)) rmSync(tmp);
        console.log(`  ✔ ${jpg}${fuente === mp4 ? "  (a tamaño 1×: este formato no tiene preajuste 4k)" : "  (2×)"}`);
      }
    }
  }
}
process.exit(fallos ? 1 : 0);
