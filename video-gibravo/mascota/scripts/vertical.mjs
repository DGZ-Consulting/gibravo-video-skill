// Corte vertical 9:16 (1080×1920) de un film 16:9 de la pieza: todo el film, para verlo en el móvil.
//   node vertical.mjs <pieza>   → <pieza>/film-9x16, proyecto HyperFrames listo para check y render
// Las escenas 16:9 son las mismas: van dentro de una ventana 1000×1200 que las encuadra y se mueve (fuoco).
// Arriba, un título por parte; abajo, la mascota en su disco y los subtítulos de la voz.
// Config en guion.json → "vertical": { etiqueta, partes: [{ a, titulo, fuoco: [[segundo, x_centro_16:9, duración]] }],
//   ocultar: ["#selector-de-escena"], css: "reglas extra solo para el vertical", logo: segundo_del_logo_final }
// Vuelve a correrlo después de cada cambio del film.
import fs from "node:fs";
import path from "node:path";
import { pieza, r2, textoPantalla } from "./_comun.mjs";

const P = pieza(process.argv[2]);
const g = P.guion, cv = g.vertical;
if (!cv?.partes?.length) { console.error('Falta "vertical.partes" en guion.json'); process.exit(1); }
const OUT = path.join(P.raiz, "film-9x16");
const film = fs.readFileSync(path.join(P.film, "index.html"), "utf8");
const timing = JSON.parse(fs.readFileSync(path.join(P.audio, "timing.json"), "utf8"));
const DURATA = g.duracion;
const LOGO = cv.logo ?? DURATA;
const W = 1000, H = 1200, K = H / 1080;
const xDi = (fx) => r2(Math.min(0, Math.max(W - 1920 * K, W / 2 - fx * K)));

const voci = [...film.matchAll(/<audio id="(vo-[^"]+|musica)" class="clip"[^>]*><\/audio>/g)].map((m) => "      " + m[0]).join("\n");
const fx = [...film.matchAll(/<audio id="((?!vo-|musica)[^"]+)" class="clip"[^>]*><\/audio>/g)].filter((m) => !/^fx-(vola|entra)/.test(m[1])).map((m) => "      " + m[0]).join("\n");
const scene = [...film.matchAll(/<div id="([^"]+)" data-composition-id="\1" data-composition-src="[^"]+"[^>]*><\/div>/g)].map((m) => "          " + m[0]).join("\n");
const logo = (film.match(/<video id="logo-end"[^>]*><\/video>/) || [""])[0];
const modi = (film.match(/modi:\s*(\[[^\n]*\]),/) || [, '[[0, "idle"]]'])[1];

// subtítulos: frases de 6 palabras como mucho, cortadas en la puntuación, escritas como en pantalla
const sott = [];
for (const e of g.escenas) {
  const p = timing[e.id].palabras;
  let cur = [];
  const chiudi = (fin) => { if (cur.length) sott.push({ a: r2(e.inicio + cur[0].offsetMs / 1000), b: r2(e.inicio + fin), testo: textoPantalla(cur.map((x) => x.word).join(" "), g.voz?.pronuncia) }); cur = []; };
  p.forEach((w, i) => {
    cur.push(w);
    const sig = p[i + 1];
    if (!sig) return chiudi(timing[e.id].dur);
    if (/[.!?:…»]$/.test(w.word) || (/,$/.test(w.word) && cur.length >= 3) || cur.length >= 6) chiudi(sig.offsetMs / 1000 - 0.05);
  });
}
sott.forEach((s, i) => {
  const serve = 0.35 + 0.28 * s.testo.split(/\s+/).length, n = sott[i + 1];
  if (s.b - s.a < serve) s.b = r2(n ? Math.min(s.a + serve, n.a - 0.05) : s.a + serve);
});

const v = cv.colores || {};
const fuochi = cv.partes.flatMap((p) => p.fuoco);
const js = [
  `      tl.set("#vista", { x: ${xDi(fuochi[0][1])}, y: 0, scale: ${r2(K * 1000) / 1000} }, 0);`,
  ...fuochi.slice(1).map(([t, x, d]) => `      tl.to("#vista", { x: ${xDi(x)}, duration: ${d}, ease: "power2.inOut" }, ${t});`),
  ...cv.partes.map((p, i) => {
    const fine = cv.partes[i + 1] ? cv.partes[i + 1].a : LOGO;
    return `      tl.fromTo("#ti${i + 1}", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, ${r2(p.a + (i ? 0.2 : 0.3))});\n      tl.to("#ti${i + 1}", { opacity: 0, y: -20, duration: 0.25, ease: "power2.in" }, ${r2(fine - 0.3)});`;
  }),
  ...sott.map((s, i) => `      sott("#st${i + 1}", ${s.a}, ${s.b});`),
].join("\n");

function copia(da, a) {
  fs.mkdirSync(a, { recursive: true });
  for (const f of fs.readdirSync(da)) {
    if (f === "renders" || f === ".hyperframes") continue;
    const s = path.join(da, f), d = path.join(a, f);
    if (fs.statSync(s).isDirectory()) copia(s, d); else fs.copyFileSync(s, d);
  }
}
fs.rmSync(path.join(OUT, "compositions"), { recursive: true, force: true });
copia(P.film, OUT);
const font = (fs.readdirSync(path.join(P.film, "assets", "fonts")) || [])[0];
const css = (film.match(/#pin-disco \{[^}]*\}/) || [""])[0];
const fondo = (film.match(/html, body \{[^}]*background: ([^;]+);/) || [, "#000"])[1];

const html = `<!doctype html>
<html lang="${g.idioma || "it"}" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <script src="assets/mascota.global.js"></script>
    <script src="assets/config.js"></script>
    <script src="assets/bocca.js"></script>
    <script src="assets/motore-mascota.js"></script>
    <style>
      @font-face{font-family:"MarcaV";src:url("assets/fonts/${font}");font-weight:300 900;font-display:block}
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: ${fondo}; }
      #root { width: 100%; height: 100%; position: relative; overflow: hidden; font-family: "MarcaV", sans-serif; background: ${fondo}; }
      #testa { position: absolute; left: 50px; width: 980px; top: 80px; height: 280px; text-align: center; }
      #etichetta { display: inline-block; background: ${v.acento || "#FF7D08"}; color: ${v.tinta || "#fff"}; font-weight: 800; font-size: 32px; padding: 10px 26px; border-radius: 999px; }
      .vtit { position: absolute; left: 0; right: 0; top: 84px; color: ${v.texto || "#fff"}; font-weight: 900; font-size: 76px; line-height: 1.04; letter-spacing: -0.02em; opacity: 0; }
      .vacc { color: ${v.acento || "#FF7D08"}; }
      #finestra { position: absolute; left: 40px; top: 380px; width: ${W}px; height: ${H}px; border-radius: 36px; overflow: hidden; background: ${fondo}; box-shadow: 0 40px 90px rgba(0,0,0,0.5); }
      #vista { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0; }
      ${(cv.ocultar || []).map((s) => `#vista ${s}`).join(", ")}${cv.ocultar?.length ? " { display: none !important; }" : ""}
      ${cv.css || ""}
      .sott { position: absolute; left: 258px; width: 790px; top: 1650px; height: 200px; display: flex; align-items: center; justify-content: center; text-align: center; opacity: 0; }
      .sott span { display: inline-block; background: rgba(10,10,10,0.9); color: #fff; font-weight: 800; font-size: 46px; line-height: 1.16; text-wrap: balance; padding: 20px 34px; border-radius: 40px; box-shadow: 0 18px 40px rgba(0,0,0,0.4); }
      ${css.replace(/left: \d+px; top: \d+px;/, "left: 40px; top: 1652px;").replace("opacity: 0;", "")}
      #pin { position: absolute; left: 0; top: 0; width: 200px; height: 200px; transform-origin: 50% 50%; z-index: 51; }
      #pin svg { display: block; width: 200px; height: 200px; overflow: visible; }
      #logo-velo { position: absolute; inset: 0; opacity: 0; z-index: 60; background: #fff; }
      #logo-velo video { position: absolute; left: 0; top: 656px; width: 1080px; height: 608px; }
    </style>
  </head>
  <body>
    <!-- generado por video-mascota/scripts/vertical.mjs: no editar a mano -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="${DURATA}" data-width="1080" data-height="1920">
      <div id="testa">
        <div id="etichetta">${cv.etiqueta || g.titulo || ""}</div>
${cv.partes.map((p, i) => `        <div class="vtit" id="ti${i + 1}">${p.titulo}</div>`).join("\n")}
      </div>
      <div id="finestra">
        <div id="vista">
${scene}
        </div>
      </div>
${sott.map((s, i) => `      <div class="sott" id="st${i + 1}"><span>${s.testo}</span></div>`).join("\n")}
      <div id="pin-disco"></div>
      <div id="pin"><svg id="pin-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"></svg></div>
${logo ? `      <div id="logo-velo">\n        ${logo}\n      </div>` : ""}
${voci}
${fx}
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      const P = (cx, cy, lato) => ({ x: cx - 100, y: cy - 100, scale: lato / 200 });
      const sott = (id, a, b) => {
        tl.fromTo(id, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.2, ease: "power3.out" }, a);
        tl.to(id, { opacity: 0, duration: 0.15, ease: "power2.in" }, b);
      };
      tl.set("#pin", P(138, 1750, 176), 0);
${js}
${logo ? `      tl.to(["#testa", "#finestra"], { opacity: 0, duration: 0.3, ease: "none" }, ${r2(LOGO - 0.3)});\n      tl.to("#logo-velo", { opacity: 1, duration: 0.4, ease: "none" }, ${LOGO});` : ""}
      MotoreMascota(tl, { svg: document.getElementById("pin-svg"), durata: ${DURATA}, modi: ${modi} });
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
fs.writeFileSync(path.join(OUT, "index.html"), html);
console.log("ok", OUT, sott.length, "subtítulos");
