// motion-marca · piezas comunes: formatos, lectura de la marca, escenas base y armado del
// proyecto HyperFrames. Las plantillas (../plantillas/*.mjs) solo eligen escenas y tiempos.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from "node:fs";
import { resolve, dirname, extname, basename } from "node:path";
import { homedir } from "node:os";

/** Formatos de salida. `top`/`bottom` delimitan la banda donde va el contenido. */
export const FORMATOS = {
  // 9:16: Instagram tapa los 168 px de arriba y todo lo que queda bajo 1330; ahí solo decoración.
  "9x16": { W: 1080, H: 1920, top: 200, bottom: 1560, textoMax: 1330, k: 1, res4k: "portrait-4k" },
  "4x5": { W: 1080, H: 1350, top: 80, bottom: 1290, textoMax: 1290, k: 0.9, res4k: null },
  "1x1": { W: 1080, H: 1080, top: 60, bottom: 1030, textoMax: 1030, k: 0.74, res4k: "square-4k" },
};

const SFX_DIR = resolve(homedir(), ".claude/skills/media-use/audio/assets/sfx");

/* ───────── color ───────── */
function lum(hex) {
  const h = hex.replace("#", "");
  const n = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contraste(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
/** El texto que mejor se lee sobre `fondo`, entre los candidatos. */
export const tintaSobre = (fondo, candidatos) => candidatos.reduce((best, c) => (contraste(c, fondo) > contraste(best, fondo) ? c : best));

/* ───────── marca ───────── */
/**
 * Lee marca.json (esquema del estudio) y resuelve rutas y roles de color.
 * Roles: deep = fondo principal · punch = acento · text = texto sobre el fondo ·
 * tinta = texto oscuro (sobre acento y sobre papel) · papel = fondo claro del cierre.
 */
export function leerMarca(ruta) {
  const base = dirname(resolve(ruta));
  const m = JSON.parse(readFileSync(ruta, "utf8"));
  const v = m.video ?? {};
  const abs = (p) => (p ? resolve(base, p) : null);
  const need = (cond, msg) => {
    if (!cond) throw new Error(`marca.json (${ruta}): ${msg}`);
  };
  need(v.deep && v.punch, "faltan video.deep (fondo) y video.punch (acento)");
  need(v.font, "falta video.font (ruta a un .woff2 o .ttf)");
  const fuente = abs(v.display_font || v.font);
  need(existsSync(fuente), `no existe la fuente ${fuente}`);
  const papel = v.paper || "#ffffff";
  const texto = v.text || "#ffffff";
  const oscuros = [v.ink, v.wash, v.deep, "#111111"].filter(Boolean);
  const marca = {
    cliente: m.cliente ?? "",
    fondo: v.deep,
    acento: v.punch,
    texto,
    papel,
    tintaAcento: tintaSobre(v.punch, [...oscuros, texto]),
    tintaPapel: tintaSobre(papel, oscuros),
    titularPapel: contraste(v.deep, papel) >= 4.5 ? v.deep : tintaSobre(papel, oscuros),
    fuente,
    pesoFuente: v.font_weight || "100 900",
    mayusculas: v.display_upper !== false,
    logoClaro: abs(m.logos?.claro),
    logoOscuro: abs(m.logos?.oscuro),
    isotipo: abs(m.logos?.isotipo),
    motivo: abs(m.motivo),
    mascota: m.mascota?.script ? { script: abs(m.mascota.script), nombre: m.mascota.nombre ?? "mascota" } : null,
    cta: m.cta ?? {},
    avisos: [],
  };
  need(marca.logoClaro && existsSync(marca.logoClaro), "falta logos.claro (logo para fondo claro): cierra todas las piezas");
  if (contraste(texto, marca.fondo) < 4.5) marca.avisos.push(`texto ${texto} sobre fondo ${marca.fondo}: contraste ${contraste(texto, marca.fondo).toFixed(1)}, bajo 4,5`);
  if (contraste(marca.tintaAcento, marca.acento) < 4.5) marca.avisos.push(`ningún color de la marca se lee bien sobre el acento ${marca.acento}`);
  return marca;
}

/* ───────── utilidades de maqueta ───────── */
export const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const px = (n) => `${Math.round(n)}px`;
/** Tamaño de letra para que `texto` quepa en `ancho` (estimación: 0,62 em por carácter en negrita). */
export const encaja = (texto, ancho, max, factor = 0.62) => Math.min(max, ancho / (Math.max(String(texto).length, 1) * factor));

/** Geometría del formato: Y(f) pasa de fracción de la banda a píxeles. */
export function geo(fmt) {
  const F = FORMATOS[fmt];
  if (!F) throw new Error(`Formato desconocido: ${fmt}. Usa ${Object.keys(FORMATOS).join(", ")}.`);
  const alto = F.bottom - F.top;
  return { ...F, fmt, alto, Y: (f) => F.top + f * alto };
}

const ICONO_CHAT =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 4.5h13A2.5 2.5 0 0 1 21 7v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4h-1A2.5 2.5 0 0 1 3 14V7a2.5 2.5 0 0 1 2.5-2.5Z"/></svg>';

/* ───────── escenas ─────────
 * Cada escena devuelve { html, css, js, mascota, sfx }.
 *   mascota: { modo, cx, cy, lado, disco }  dónde y cómo actúa la mascota en esa escena
 *   sfx:     [{ nombre, at }]               sonidos, cada uno con su causa en pantalla
 * `t0` es el segundo en que empieza; `fin` cuándo sale (null = no sale: es el cierre).
 */

/** Titular pequeño que queda arriba en las escenas interiores. */
function cabecera(id, d, g, marca) {
  const texto = [d.titulo1, d.titulo2].filter(Boolean).join(" ");
  const size = encaja(texto, 900, 58 * g.k, marca.mayusculas ? 0.68 : 0.6);
  return {
    html: `<div id="${id}-cab" class="mm-centro">${esc(texto)}</div>`,
    css: `#${id}-cab { top: ${px(g.Y(0))}; font-size: ${px(size)}; font-weight: 900; letter-spacing: -0.02em; ${marca.mayusculas ? "text-transform: uppercase;" : ""} opacity: 0.92; }`,
    alto: size * 1.2,
  };
}

/** Gancho: etiqueta + titular enorme con la segunda línea resaltada. Ya está en pantalla en el fotograma 0. */
function _gancho(id, d, g, marca, t0, fin) {
  const k = g.k;
  const pill = 40 * k;
  // Las mayúsculas en negrita ocupan más: ~0,7 em por carácter.
  const fc = marca.mayusculas ? 0.7 : 0.6;
  const t1 = encaja(d.titulo1, 980, 170 * k, fc);
  const t2 = encaja(d.titulo2, 840, 200 * k, fc);
  const cajaW = Math.min(1000, String(d.titulo2).length * t2 * fc + 90 * k);
  const pillTop = g.Y(0);
  const t1Top = pillTop + pill * 2.3 + 34 * k;
  const t2Top = t1Top + t1 * 1.0 + 14 * k;
  const cajaH = t2 * 1.14;
  const libre = g.bottom - (t2Top + cajaH);
  // El disco mide 1,18 × la mascota: se reserva sitio para que no pise el texto.
  const lado = Math.min(libre * 0.78, 760 * k);
  return {
    html: `
    <div id="${id}" class="mm-llena clip" data-start="${t0}" data-duration="${(fin - t0).toFixed(2)}">
      <div id="${id}-pill" class="mm-centro"><span class="mm-pill">${esc(d.etiqueta)}</span></div>
      <div id="${id}-t1" class="mm-centro mm-titular">${esc(d.titulo1)}</div>
      <div id="${id}-caja" class="mm-abs"><div id="${id}-hl" class="mm-llena"></div><div id="${id}-t2" class="mm-llena mm-titular">${esc(d.titulo2)}</div></div>
    </div>`,
    css: `
    #${id}-pill { top: ${px(pillTop)}; } #${id}-pill .mm-pill { font-size: ${px(pill)}; padding: ${px(pill * 0.5)} ${px(pill * 1.1)}; }
    #${id}-t1 { top: ${px(t1Top)}; font-size: ${px(t1)}; line-height: 1; }
    #${id}-caja { left: ${px((g.W - cajaW) / 2)}; top: ${px(t2Top)}; width: ${px(cajaW)}; height: ${px(cajaH)}; }
    #${id}-hl { border-radius: ${px(cajaH * 0.14)}; background: ${marca.acento}; }
    #${id}-t2 { font-size: ${px(t2)}; line-height: ${px(cajaH)}; text-align: center; color: ${marca.tintaAcento}; }`,
    js: `
    // Gancho: todo en pantalla desde el fotograma 0; solo salta el resaltado.
    tl.fromTo("#${id}-hl", { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.4, ease: "expo.out" }, ${t0 + 0.3});
    tl.fromTo("#${id}-t2", { color: "${marca.texto}" }, { color: "${marca.tintaAcento}", duration: 0.2, ease: "power2.inOut" }, ${t0 + 0.35});
    tl.to(["#${id}-pill", "#${id}-t1", "#${id}-caja"], { x: -${g.W + 200}, filter: "blur(18px)", duration: 0.3, ease: "power3.in", stagger: 0.03 }, ${fin - 0.32});`,
    mascota: { modo: "wave", cx: g.W / 2, cy: t2Top + cajaH + libre * 0.52, lado, disco: true },
    sfx: [{ nombre: "whoosh-short", at: t0 + 0.28 }],
  };
}

/** Precio: el viejo tachado (opcional) y el nuevo cayendo grande. */
function _precio(id, d, g, marca, t0, fin) {
  const k = g.k;
  const cab = cabecera(id, d, g, marca);
  const top = g.Y(0) + cab.alto + 40 * k;
  const viejo = d.precioAntes ? 104 * k : 0;
  const precio = encaja(d.precio, 1000, 380 * k, 0.56);
  const precioTop = top + (viejo ? viejo * 1.25 : 0);
  const nota = 52 * k;
  const notaTop = precioTop + precio * 1.04;
  const libre = g.bottom - (notaTop + nota * 1.4);
  const lado = Math.min(libre * 0.76, 700 * k);
  const tachado = String(d.precioAntes ?? "").length * viejo * 0.6;
  return {
    html: `
    <div id="${id}" class="mm-llena clip" data-start="${t0}" data-duration="${(fin - t0).toFixed(2)}">
      ${cab.html}
      ${viejo ? `<div id="${id}-viejo" class="mm-centro">${esc(d.precioAntes)}<i></i></div>` : ""}
      <div id="${id}-precio" class="mm-centro mm-titular">${esc(d.precio)}</div>
      ${d.nota ? `<div id="${id}-nota" class="mm-centro">${esc(d.nota)}</div>` : ""}
    </div>`,
    css: `
    ${cab.css}
    #${id}-viejo { top: ${px(top)}; font-size: ${px(viejo)}; font-weight: 700; }
    #${id}-viejo i { position: absolute; left: ${px((g.W - tachado) / 2)}; top: ${px(viejo * 0.56)}; width: ${px(tachado)}; height: ${px(Math.max(8, viejo * 0.11))}; border-radius: 99px; background: ${marca.acento}; }
    #${id}-precio { top: ${px(precioTop)}; font-size: ${px(precio)}; line-height: 1; letter-spacing: -0.045em; }
    #${id}-nota { top: ${px(notaTop)}; font-size: ${px(nota)}; font-weight: 700; }`,
    js: `
    // Precio: entra el viejo, se tacha, cae el nuevo.
    tl.fromTo("#${id}-cab", { opacity: 0, y: 20 }, { opacity: 0.92, y: 0, duration: 0.35, ease: "expo.out" }, ${t0 + 0.05});
    ${
      viejo
        ? `tl.fromTo("#${id}-viejo", { opacity: 0, x: 200 }, { opacity: 0.78, x: 0, duration: 0.35, ease: "expo.out" }, ${t0 + 0.15});
    tl.fromTo("#${id}-viejo i", { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.25, ease: "power3.out" }, ${t0 + 0.5});`
        : ""
    }
    tl.fromTo("#${id}-precio", { scale: 1.7, opacity: 0, filter: "blur(18px)" }, { scale: 1, opacity: 1, filter: "blur(0px)", duration: 0.5, ease: "expo.out" }, ${t0 + (viejo ? 0.65 : 0.25)});
    ${d.nota ? `tl.fromTo("#${id}-nota", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: "power4.out" }, ${t0 + (viejo ? 1.0 : 0.6)});` : ""}`,
    mascota: { modo: "cheer", cx: g.W / 2, cy: notaTop + nota * 1.4 + libre * 0.5, lado, disco: true },
    sfx: [
      { nombre: "whoosh-short", at: t0 - 0.05 },
      { nombre: "impact-bass-1", at: t0 + (viejo ? 0.65 : 0.25) },
    ],
  };
}

/** Plazas: una rejilla que se llena y deja las libres en acento; el contador baja. */
function _plazas(id, d, g, marca, t0, fin) {
  const k = g.k;
  const cab = cabecera(id, d, g, marca);
  const total = Math.max(1, Math.min(40, Number(d.total) || 20));
  const libres = Math.max(0, Math.min(total, Number(d.libres) || 0));
  const cols = total <= 12 ? 4 : 5;
  const filas = Math.ceil(total / cols);
  const top = g.Y(0) + cab.alto + 50 * k;
  const etiqueta = 72 * k;
  const libreV = g.bottom - top - etiqueta * 1.6;
  const mascotaLado = Math.min(libreV * 0.32, 420 * k);
  const paso = Math.min(178 * k, (libreV - mascotaLado * 1.25) / filas);
  const celda = paso * 0.74;
  const x0 = (g.W - (cols - 1) * paso - celda) / 2;
  const celdas = Array.from({ length: total }, (_, i) => {
    const libre = i >= total - libres;
    return `<div class="${id}-c mm-abs ${libre ? "es-libre" : ""}" style="left:${px(x0 + (i % cols) * paso)};top:${px(top + Math.floor(i / cols) * paso)}"></div>`;
  }).join("");
  const etiquetaTop = top + filas * paso + 6 * k;
  return {
    html: `
    <div id="${id}" class="mm-llena clip" data-start="${t0}" data-duration="${(fin - t0).toFixed(2)}">
      ${cab.html}
      ${celdas}
      <div id="${id}-lab" class="mm-centro"><span id="${id}-n">${total}</span> ${esc(d.textoPlazas)}</div>
    </div>`,
    css: `
    ${cab.css}
    .${id}-c { width: ${px(celda)}; height: ${px(celda)}; border-radius: ${px(celda * 0.27)}; background: ${marca.texto}; opacity: 0.2; }
    .${id}-c.es-libre { background: ${marca.acento}; opacity: 1; }
    #${id}-lab { top: ${px(etiquetaTop)}; font-size: ${px(etiqueta)}; font-weight: 800; }`,
    js: `
    // Plazas: la rejilla aparece casilla a casilla y el contador baja hasta las que quedan.
    tl.fromTo("#${id}-cab", { opacity: 0, y: 20 }, { opacity: 0.92, y: 0, duration: 0.35, ease: "expo.out" }, ${t0 + 0.05});
    tl.fromTo(".${id}-c", { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(1.8)", stagger: 0.035 }, ${t0 + 0.25});
    tl.fromTo("#${id}-lab", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: "expo.out" }, ${t0 + 0.4});
    { const n = { v: ${total} }; const el = document.querySelector("#${id}-n");
      tl.to(n, { v: ${libres}, duration: 1.1, ease: "power2.out", onUpdate: () => { el.textContent = Math.round(n.v); } }, ${t0 + 0.6}); }
    tl.to(".${id}-c.es-libre", { scale: 1.16, duration: 0.18, ease: "power2.out", yoyo: true, repeat: 1, stagger: 0.04 }, ${t0 + 1.8});
    tl.to(["#${id}-cab", ".${id}-c", "#${id}-lab"], { x: -${g.W + 200}, filter: "blur(18px)", duration: 0.3, ease: "power3.in", stagger: 0.006 }, ${fin - 0.32});`,
    mascota: { modo: "think", cx: g.W / 2, cy: etiquetaTop + etiqueta * 1.5 + mascotaLado * 0.55, lado: mascotaLado, disco: true },
    sfx: [
      { nombre: "whoosh-short", at: t0 - 0.05 },
      { nombre: "pop", at: t0 + 1.8 },
    ],
  };
}

/** Detalles: hasta tres fichas blancas con icono opcional (ruta a un SVG). */
function _detalles(id, d, g, marca, t0, fin) {
  const k = g.k;
  const cab = cabecera(id, d, g, marca);
  const filas = (d.detalles ?? []).slice(0, 3);
  const top = g.Y(0) + cab.alto + 46 * k;
  const libreV = g.bottom - top;
  const mascotaLado = Math.min(libreV * 0.34, 460 * k);
  const paso = Math.min(250 * k, (libreV - mascotaLado * 1.25) / Math.max(filas.length, 1));
  const alto = paso * 0.86;
  const html = filas
    .map((f, i) => {
      const icono = f.icono && existsSync(f.icono) ? readFileSync(f.icono, "utf8").replace(/<\?xml[^>]*>/, "").trim() : `<span class="mm-num">${i + 1}</span>`;
      return `<div class="${id}-f mm-abs" style="top:${px(top + i * paso)}">${icono}<div><b>${esc(f.titulo)}</b>${f.sub ? `<span>${esc(f.sub)}</span>` : ""}</div></div>`;
    })
    .join("");
  return {
    html: `
    <div id="${id}" class="mm-llena clip" data-start="${t0}" data-duration="${(fin - t0).toFixed(2)}">
      ${cab.html}
      ${html}
    </div>`,
    css: `
    ${cab.css}
    .${id}-f { left: 70px; width: ${g.W - 140}px; height: ${px(alto)}; border-radius: ${px(alto * 0.24)}; background: ${marca.papel}; color: ${marca.tintaPapel}; display: flex; align-items: center; gap: ${px(34 * k)}; padding: 0 ${px(44 * k)}; box-shadow: 0 18px 50px rgba(0, 0, 0, 0.22); }
    .${id}-f svg, .${id}-f .mm-num { width: ${px(alto * 0.5)}; height: ${px(alto * 0.5)}; flex: 0 0 auto; }
    .${id}-f .mm-num { border-radius: 50%; background: ${marca.acento}; color: ${marca.tintaAcento}; font-weight: 900; font-size: ${px(alto * 0.3)}; display: grid; place-items: center; }
    .${id}-f b { display: block; font-size: ${px(Math.min(56 * k, alto * 0.3))}; font-weight: 800; line-height: 1.1; }
    .${id}-f span { display: block; font-size: ${px(Math.min(36 * k, alto * 0.2))}; font-weight: 500; opacity: 0.72; }`,
    js: `
    // Detalles: las fichas entran una tras otra y salen juntas.
    tl.fromTo("#${id}-cab", { opacity: 0, y: 20 }, { opacity: 0.92, y: 0, duration: 0.35, ease: "expo.out" }, ${t0 + 0.05});
    tl.fromTo(".${id}-f", { x: ${g.W + 100}, filter: "blur(14px)" }, { x: 0, filter: "blur(0px)", duration: 0.55, ease: "expo.out", stagger: 0.16 }, ${t0 + 0.2});
    tl.to(["#${id}-cab", ".${id}-f"], { x: -${g.W + 200}, filter: "blur(18px)", duration: 0.3, ease: "power3.in", stagger: 0.04 }, ${fin - 0.34});`,
    mascota: { modo: "guide", cx: g.W / 2, cy: top + filas.length * paso + mascotaLado * 0.52, lado: mascotaLado, disco: true },
    sfx: [{ nombre: "whoosh-short", at: t0 - 0.05 }],
  };
}

/** Cierre: sube el papel, logo, llamada y botón. No sale: aguanta hasta el final. */
function _cierre(id, d, g, marca, t0, fin) {
  const k = g.k;
  const logoW = 820 * k;
  const logoTop = g.Y(0.02);
  const logoH = logoW * 0.3;
  const lineas = String(d.cta ?? "").split("\n");
  const cta = Math.min(...lineas.map((l) => encaja(l, 960, 124 * k, 0.56)));
  const ctaTop = logoTop + logoH + 60 * k;
  const boton = 44 * k;
  const botonTop = ctaTop + cta * 1.04 * lineas.length + 44 * k;
  const libre = g.bottom - (botonTop + boton * 2.4);
  const lado = Math.min(libre * 0.95, 720 * k);
  return {
    html: `
    <div class="mm-llena clip" data-start="${(t0 - 0.2).toFixed(2)}" data-duration="${(fin - t0 + 0.2).toFixed(2)}" id="${id}-capa"><div id="${id}-papel" class="mm-llena"></div></div>
    <div id="${id}" class="mm-llena clip" data-start="${t0}" data-duration="${(fin - t0).toFixed(2)}">
      <img id="${id}-logo" class="mm-abs" src="assets/logo-claro${extname(marca.logoClaro)}" alt="">
      <div id="${id}-cta" class="mm-centro mm-titular">${lineas.map(esc).join("<br>")}</div>
      ${d.ctaBoton ? `<div id="${id}-btn" class="mm-centro"><span class="mm-pill">${ICONO_CHAT}${esc(d.ctaBoton)}</span></div>` : ""}
    </div>`,
    css: `
    #${id}-papel { background: ${marca.papel}; }
    #${id}-logo { left: ${px((g.W - logoW) / 2)}; top: ${px(logoTop)}; width: ${px(logoW)}; }
    #${id}-cta { top: ${px(ctaTop)}; font-size: ${px(cta)}; line-height: 1.04; color: ${marca.titularPapel}; }
    #${id}-btn { top: ${px(botonTop)}; } #${id}-btn .mm-pill { font-size: ${px(boton)}; padding: ${px(boton * 0.62)} ${px(boton * 1.2)}; display: inline-flex; align-items: center; gap: ${px(boton * 0.4)}; text-transform: none; letter-spacing: 0; }
    #${id}-btn svg { width: ${px(boton * 1.2)}; height: ${px(boton * 1.2)}; }`,
    js: `
    // Cierre: el papel sube desde abajo; logo, llamada y botón.
    tl.fromTo("#${id}-papel", { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: "power3.inOut" }, ${t0 - 0.2});
    tl.fromTo("#${id}-logo", { opacity: 0, filter: "blur(12px)", scale: 1.08 }, { opacity: 1, filter: "blur(0px)", scale: 1, duration: 0.45, ease: "power4.out" }, ${t0 + 0.2});
    tl.fromTo("#${id}-cta", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, ${t0 + 0.45});
    ${d.ctaBoton ? `tl.fromTo("#${id}-btn .mm-pill", { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.6)" }, ${t0 + 0.85});` : ""}`,
    mascota: { modo: "guide", cx: g.W / 2, cy: botonTop + boton * 2.4 + libre * 0.5, lado, disco: false },
    sfx: [
      { nombre: "whoosh", at: t0 - 0.2 },
      ...(d.ctaBoton ? [{ nombre: "pop", at: t0 + 0.9 }] : []),
    ],
  };
}

/**
 * Centra la escena en la banda: si bajo la mascota sobra sitio, baja todo la mitad de lo que sobra.
 * Sin esto las piezas 9:16 quedan pegadas arriba con medio lienzo vacío.
 */
function centrar(fn, g) {
  const a = fn(g);
  const bajo = a.mascota.cy + (a.mascota.lado * (a.mascota.disco ? 1.18 : 1)) / 2;
  const holgura = g.bottom - bajo;
  if (holgura < 24) return a;
  const top = g.top + holgura * 0.5;
  const alto = g.bottom - top;
  return fn({ ...g, top, alto, Y: (f) => top + f * alto });
}
export const escenaGancho = (id, d, g, marca, t0, fin) => centrar((gg) => _gancho(id, d, gg, marca, t0, fin), g);
export const escenaPrecio = (id, d, g, marca, t0, fin) => centrar((gg) => _precio(id, d, gg, marca, t0, fin), g);
export const escenaPlazas = (id, d, g, marca, t0, fin) => centrar((gg) => _plazas(id, d, gg, marca, t0, fin), g);
export const escenaDetalles = (id, d, g, marca, t0, fin) => centrar((gg) => _detalles(id, d, gg, marca, t0, fin), g);
export const escenaCierre = (id, d, g, marca, t0, fin) => centrar((gg) => _cierre(id, d, gg, marca, t0, fin), g);

/* ───────── armado ───────── */
const CSS_BASE = (marca) => `
    @font-face { font-family: "Marca"; src: url("assets/fuente${extname(marca.fuente)}"); font-weight: ${marca.pesoFuente}; }
    #root { position: absolute; inset: 0; overflow: hidden; font-family: "Marca", sans-serif; color: ${marca.texto}; }
    .mm-abs { position: absolute; }
    .mm-llena { position: absolute; inset: 0; }
    .mm-centro { position: absolute; left: 0; width: 100%; text-align: center; }
    .mm-titular { font-weight: 900; letter-spacing: -0.035em; ${marca.mayusculas ? "text-transform: uppercase;" : ""} }
    .mm-pill { display: inline-block; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; border-radius: 999px; background: ${marca.acento}; color: ${marca.tintaAcento}; }
    #mm-suelo { background: ${marca.fondo}; }
    #mm-motivo { left: -200px; top: -200px; width: 1500px; height: 2400px; background: url("assets/motivo.svg") 0 0 / 240px; }
    #mm-disco { left: 0; top: 0; width: 400px; height: 400px; border-radius: 50%; background: ${marca.papel}; box-shadow: 0 30px 80px rgba(0, 0, 0, 0.3); }
    #mm-actor { left: 0; top: 0; width: 400px; height: 400px; }
    #mm-actor img { width: 100%; height: 100%; object-fit: contain; }
    #mm-aviso { position: absolute; right: 60px; font-size: 28px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.55; }`;

/** Script que dibuja la mascota en función del tiempo y mueve actor y disco entre escenas. */
function actorJs(marca, escenas, tiempos, dur) {
  const marcas = escenas.map((e, i) => ({ at: tiempos[i], ...e.mascota }));
  const pos = (m, esDisco) => {
    const lado = esDisco ? m.lado * 1.18 : m.lado;
    return `{ x: ${(m.cx - lado / 2).toFixed(1)}, y: ${(m.cy - lado / 2).toFixed(1)}, scale: ${(lado / 400).toFixed(4)}, transformOrigin: "0 0" }`;
  };
  let js = `
    // La mascota (o el isotipo) viaja de una escena a otra sobre su disco blanco.
    tl.set("#mm-actor", ${pos(marcas[0], false)}, 0);
    tl.set("#mm-disco", { ...${pos(marcas[0], true)}, opacity: ${marcas[0].disco ? 1 : 0} }, 0);`;
  for (let i = 1; i < marcas.length; i++) {
    const m = marcas[i];
    js += `
    tl.to("#mm-actor", { ...${pos(m, false)}, duration: 0.6, ease: "power3.inOut" }, ${(m.at - 0.1).toFixed(2)});
    tl.to("#mm-disco", { ...${pos(m, true)}, opacity: ${m.disco ? 1 : 0}, duration: 0.6, ease: "power3.inOut" }, ${(m.at - 0.1).toFixed(2)});`;
  }
  if (!marca.mascota) return js;
  const cues = JSON.stringify(marcas.map((m) => ({ at: m.at, mode: m.modo })));
  return (
    `
    ${readFileSync(marca.mascota.script, "utf8")}
    {
      const el = document.querySelector("#mm-actor");
      el.innerHTML = '<svg viewBox="0 0 200 200" style="display:block;width:100%;height:100%;overflow:visible"><defs>' + Mascota.defsMarkup("mm") + "</defs><g></g></svg>";
      const g = el.querySelector("g");
      const cues = ${cues};
      const suave = (x) => x * x * (3 - 2 * x);
      // Pose = función pura del tiempo: los estados se funden en 0,35 s y el parpadeo va a tiempos fijos.
      const dibuja = (t) => {
        let i = 0;
        while (i + 1 < cues.length && t >= cues[i + 1].at) i++;
        const a = Mascota.targetPose(cues[i].mode, t);
        const pose = { ...a };
        if (i > 0 && t < cues[i].at + 0.35) {
          const w = suave((t - cues[i].at) / 0.35);
          const b = Mascota.targetPose(cues[i - 1].mode, t);
          for (const k in a) pose[k] = b[k] + (a[k] - b[k]) * w;
          pose.happy = w > 0.5 ? a.happy : b.happy;
          pose.mouthOpen = w > 0.5 ? a.mouthOpen : b.mouthOpen;
        }
        pose.orbit = 2.2 + t * 2.4;
        const desde = (t + 0.4) % 2.7;
        const blink = desde < 0.16 ? Math.abs(1 - (desde / 0.16) * 2) : 1;
        g.innerHTML = Mascota.renderInner(pose, { prefix: "mm", blink, t });
      };
      const reloj = { t: 0 };
      tl.to(reloj, { t: ${dur}, duration: ${dur}, ease: "none", onUpdate: () => dibuja(reloj.t) }, 0);
      dibuja(0);
    }` + js
  );
}

/**
 * Escribe un proyecto HyperFrames para una pieza en un formato.
 * @returns {{ dir: string, dur: number, posterAt: number }}
 */
export function armar({ marca, pieza, plantilla, fmt, dirSalida }) {
  const g = geo(fmt);
  const id = `${pieza.id}-${fmt}`;
  const { escenas, tiempos, dur, posterAt } = plantilla.construir(pieza.datos, g, marca);
  const dir = resolve(dirSalida, id);
  mkdirSync(resolve(dir, "compositions"), { recursive: true });
  mkdirSync(resolve(dir, "assets/sfx"), { recursive: true });
  copyFileSync(marca.fuente, resolve(dir, `assets/fuente${extname(marca.fuente)}`));
  copyFileSync(marca.logoClaro, resolve(dir, `assets/logo-claro${extname(marca.logoClaro)}`));
  if (marca.motivo) copyFileSync(marca.motivo, resolve(dir, "assets/motivo.svg"));
  if (!marca.mascota && marca.isotipo) copyFileSync(marca.isotipo, resolve(dir, `assets/isotipo${extname(marca.isotipo)}`));

  // Sonidos: solo los que existen en media-use; sin ellos la pieza sale muda y se avisa.
  const sfx = pieza.sonido === false ? [] : escenas.flatMap((e) => e.sfx ?? []).filter((s) => s.at >= 0 && s.at < dur - 0.2);
  const audio = [];
  const faltan = new Set();
  sfx.forEach((s, i) => {
    const origen = resolve(SFX_DIR, `${s.nombre}.mp3`);
    if (!existsSync(origen)) return faltan.add(s.nombre);
    copyFileSync(origen, resolve(dir, `assets/sfx/${s.nombre}.mp3`));
    // El pico llega un fotograma después de la imagen: la luz va antes que el sonido.
    const at = (s.at + 1 / 30).toFixed(3);
    audio.push(`<audio id="sfx-${i}" class="clip" src="assets/sfx/${s.nombre}.mp3" data-start="${at}" data-duration="${(dur - at).toFixed(2)}" data-track-index="${3 + i}" data-volume="0.45"></audio>`);
  });

  const actor = marca.mascota ? "" : marca.isotipo ? `<img src="assets/isotipo${extname(marca.isotipo)}" alt="">` : "";
  const escena = `<!-- Generado por motion-marca (plantilla ${pieza.plantilla}). Edita pieza.json y vuelve a crear. -->
<template>
  <style>${CSS_BASE(marca)}
    #mm-aviso { top: ${px(g.top - 10)}; }
${escenas.map((e) => e.css).join("\n")}
  </style>
  <div id="root" data-composition-id="pieza" data-width="${g.W}" data-height="${g.H}">
    <div id="mm-suelo" class="mm-llena clip" data-start="0" data-duration="${dur}"></div>
    ${marca.motivo ? `<div id="mm-capa-motivo" class="mm-llena clip" data-start="0" data-duration="${dur}" data-layout-allow-overflow><div id="mm-motivo" class="mm-abs"></div></div>` : ""}
${escenas.map((e) => e.html).join("\n")}
    <div id="mm-capa-actor" class="mm-llena clip" data-start="0" data-duration="${dur}" data-layout-allow-overflow>
      <div id="mm-disco" class="mm-abs"></div>
      <div id="mm-actor" class="mm-abs">${actor}</div>
    </div>
    ${pieza.datos.aviso ? `<div id="mm-aviso" class="clip" data-start="0" data-duration="${tiempos[tiempos.length - 1].toFixed(2)}">${esc(pieza.datos.aviso)}</div>` : ""}
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    ${marca.motivo ? `tl.fromTo("#mm-motivo", { x: 0, y: 0 }, { x: -160, y: -200, duration: ${dur}, ease: "none" }, 0);` : ""}
${escenas.map((e) => e.js).join("\n")}
${actorJs(marca, escenas, tiempos, dur)}
    window.__timelines["pieza"] = tl;
  </script>
</template>
`;
  const raiz = `<!doctype html>
<!-- Generado por motion-marca. Edita pieza.json y vuelve a crear. -->
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${g.W}, height=${g.H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${g.W}px; height: ${g.H}px; overflow: hidden; background: ${marca.fondo}; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${dur}" data-width="${g.W}" data-height="${g.H}">
      <div id="pieza" data-composition-id="pieza" data-composition-src="compositions/pieza.html" data-start="0" data-duration="${dur}"
        data-track-index="1" data-track-kind="graphics" data-width="${g.W}" data-height="${g.H}"></div>
      ${audio.join("\n      ")}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
  writeFileSync(resolve(dir, "index.html"), raiz);
  writeFileSync(resolve(dir, "compositions/pieza.html"), escena);
  writeFileSync(
    resolve(dir, "hyperframes.json"),
    JSON.stringify({ $schema: "https://hyperframes.heygen.com/schema/hyperframes.json", registry: "https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry", paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true }, authoringSkill: "hyperframes" }, null, 2) + "\n"
  );
  return { dir, id, dur, posterAt, res4k: g.res4k, sinSonido: [...faltan], nombre: basename(dir) };
}
