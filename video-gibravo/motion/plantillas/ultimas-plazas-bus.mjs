// Variante local de «ultimas-plazas» (motion-marca) para un pullman real de GiBravo, 11 s.
// La escena de plazas de la skill limita la rejilla a 40 casillas y los buses tienen 53:
// aquí la rejilla es el plano del bus visto desde arriba (frente a la izquierda) y las
// plazas libres son las reales, en su sitio. Gancho, precio y cierre son los de la skill.
//
// Uso: "plantilla" con el nombre de este archivo sin .mjs
// (crear.mjs hace resolve(skill/plantillas, plantilla) y una ruta absoluta gana).
import { escenaGancho, escenaPrecio, escenaCierre, esc, px, encaja } from "../scripts/lib.mjs";

export const campos = {
  etiqueta: "Píldora (p. ej. «Ultimi posti»).",
  titulo1: "Primera línea del titular. 1–2 palabras.",
  titulo2: "Segunda línea, resaltada. 1–2 palabras.",
  total: "Plazas del bus (tour_bus.cantidadAsientos). 4 por fila; si sobra 1, va en el pasillo de la última fila.",
  liberi: "Números de asiento libres (asientos_bus con isVendido = false).",
  textoPlazas: "Texto tras el número (p. ej. «posti rimasti»).",
  precio: "Precio, con moneda.",
  nota: "Opcional. Una línea bajo el precio.",
  cta: "Llamada del cierre (\\n para dos líneas).",
  ctaBoton: "Opcional. Texto del botón.",
};

/** Copia de cabecera() de lib.mjs (no se exporta). */
function cabecera(id, d, g, marca) {
  const texto = [d.titulo1, d.titulo2].filter(Boolean).join(" ");
  const size = encaja(texto, 900, 58 * g.k, marca.mayusculas ? 0.68 : 0.6);
  return {
    html: `<div id="${id}-cab" class="mm-centro">${esc(texto)}</div>`,
    css: `#${id}-cab { top: ${px(g.Y(0))}; font-size: ${px(size)}; font-weight: 900; letter-spacing: -0.02em; ${marca.mayusculas ? "text-transform: uppercase;" : ""} opacity: 0.92; }`,
    alto: size * 1.2,
  };
}

/** Copia de centrar() de lib.mjs: baja la escena la mitad de lo que sobra bajo la mascota. */
function centrar(fn, g) {
  const a = fn(g);
  const bajo = a.mascota.cy + (a.mascota.lado * (a.mascota.disco ? 1.18 : 1)) / 2;
  const holgura = g.bottom - bajo;
  if (holgura < 24) return a;
  const top = g.top + holgura * 0.5;
  const alto = g.bottom - top;
  return fn({ ...g, top, alto, Y: (f) => top + f * alto });
}

/** Asiento n → { col, carril }: col = fila del bus (0 = delante), carril 0,1 | 2 pasillo | 3,4. */
function plano(total) {
  const pasillo = total % 4 === 1;
  const filas = pasillo ? (total - 1) / 4 : Math.ceil(total / 4);
  const pos = (n) => {
    if (pasillo && n === total) return { col: filas - 1, carril: 2 };
    const i = n - 1;
    return { col: Math.floor(i / 4), carril: [0, 1, 3, 4][i % 4] };
  };
  return { filas, pos };
}

/** Plazas: el plano del bus se llena, las libres quedan en acento y el contador baja. */
function _plazasBus(id, d, g, marca, t0, fin) {
  const k = g.k;
  const total = Number(d.total);
  const liberi = new Set((d.liberi ?? []).map(Number));
  if (!(total >= 4 && total <= 80)) throw new Error(`ultimas-plazas-bus: total fuera de rango (${d.total})`);
  if ([...liberi].some((n) => !(n >= 1 && n <= total))) throw new Error("ultimas-plazas-bus: hay asientos libres fuera del bus");
  const libres = liberi.size;
  const cab = cabecera(id, d, g, marca);
  const { filas, pos } = plano(total);

  // Contorno del bus: 960 px de ancho como mucho; delante (izquierda) un poco más de morro.
  const anchoMax = 960;
  const paso = Math.min(84, anchoMax / (filas - 0.22 + 0.8 + 0.8));
  const celda = paso * 0.78;
  const pad = paso * 0.4;
  const morro = paso * 0.8;
  const busW = filas * paso - (paso - celda) + 2 * pad + morro;
  const busH = 5 * paso - (paso - celda) + 2 * pad;
  const busX = (g.W - busW) / 2;
  const busY = g.Y(0) + cab.alto + 56 * k;
  const x0 = busX + morro + pad;
  const y0 = busY + pad;

  const celdas = Array.from({ length: total }, (_, i) => {
    const n = i + 1;
    const p = pos(n);
    return `<div class="${id}-c mm-abs${liberi.has(n) ? " es-libre" : ""}" style="left:${px(x0 + p.col * paso)};top:${px(y0 + p.carril * paso)}"></div>`;
  }).join("");

  const etiqueta = 80 * k;
  const etiquetaTop = busY + busH + 44 * k;
  const libre = g.bottom - (etiquetaTop + etiqueta * 1.5);
  const lado = Math.min(libre * 0.78, 560 * k);
  return {
    html: `
    <div id="${id}" class="mm-llena clip" data-start="${t0}" data-duration="${(fin - t0).toFixed(2)}">
      ${cab.html}
      <div id="${id}-bus" class="mm-abs"></div>
      ${celdas}
      <div id="${id}-lab" class="mm-centro"><span id="${id}-n">${total}</span> ${esc(d.textoPlazas)}</div>
    </div>`,
    css: `
    ${cab.css}
    #${id}-bus { left: ${px(busX)}; top: ${px(busY)}; width: ${px(busW)}; height: ${px(busH)}; border: ${px(Math.max(4, paso * 0.07))} solid ${marca.texto}; opacity: 0.45;
      border-radius: ${px(paso * 1.1)} ${px(paso * 0.35)} ${px(paso * 0.35)} ${px(paso * 1.1)}; }
    .${id}-c { width: ${px(celda)}; height: ${px(celda)}; border-radius: ${px(celda * 0.27)}; background: ${marca.texto}; opacity: 0.2; }
    .${id}-c.es-libre { background: ${marca.acento}; opacity: 1; }
    #${id}-lab { top: ${px(etiquetaTop)}; font-size: ${px(etiqueta)}; font-weight: 800; }`,
    js: `
    // Plazas: aparece el bus, se llena de delante atrás y el contador baja hasta las que quedan.
    tl.fromTo("#${id}-cab", { opacity: 0, y: 20 }, { opacity: 0.92, y: 0, duration: 0.35, ease: "expo.out" }, ${t0 + 0.05});
    tl.fromTo("#${id}-bus", { opacity: 0, scaleX: 0.85, transformOrigin: "0% 50%" }, { opacity: 0.45, scaleX: 1, duration: 0.45, ease: "expo.out" }, ${t0 + 0.12});
    tl.fromTo(".${id}-c", { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(1.8)", stagger: 0.012 }, ${t0 + 0.25});
    tl.fromTo("#${id}-lab", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: "expo.out" }, ${t0 + 0.4});
    { const n = { v: ${total} }; const el = document.querySelector("#${id}-n");
      tl.to(n, { v: ${libres}, duration: 1.1, ease: "power2.out", onUpdate: () => { el.textContent = Math.round(n.v); } }, ${t0 + 0.6}); }
    tl.to(".${id}-c.es-libre", { scale: 1.22, duration: 0.18, ease: "power2.out", stagger: { each: 0.02, yoyo: true, repeat: 1 } }, ${t0 + 1.7});
    // repeat/yoyo dentro de stagger: cada casilla late y vuelve. En el nivel superior GSAP repetiría
    // el grupo entero y las primeras casillas seguirían grandes al salir la escena.
    tl.to(["#${id}-cab", "#${id}-bus", ".${id}-c", "#${id}-lab"], { x: -${g.W + 200}, filter: "blur(18px)", duration: 0.3, ease: "power3.in", stagger: 0.003 }, ${fin - 0.32});`,
    mascota: { modo: "think", cx: g.W / 2, cy: etiquetaTop + etiqueta * 1.5 + libre * 0.5, lado, disco: true },
    sfx: [
      { nombre: "whoosh-short", at: t0 - 0.05 },
      { nombre: "pop", at: t0 + 1.7 },
    ],
  };
}

const escenaPlazasBus = (id, d, g, marca, t0, fin) => centrar((gg) => _plazasBus(id, d, gg, marca, t0, fin), g);

export function construir(d, g, marca) {
  const tiempos = [0, 2.4, 5.2, 7.9];
  // Cierre 0,5 s más largo que la plantilla de la skill: el botón lleva el número de WhatsApp
  // y la última línea necesita ≥ 2 s en pantalla (aviso line_unread de hyperframes check).
  const dur = 11;
  const escenas = [
    escenaGancho("e1", d, g, marca, tiempos[0], tiempos[1]),
    escenaPlazasBus("e2", d, g, marca, tiempos[1], tiempos[2]),
    escenaPrecio("e3", d, g, marca, tiempos[2], tiempos[3]),
    escenaCierre("e4", d, g, marca, tiempos[3], dur),
  ];
  // El flyer estático es el bus con el contador ya en su número final.
  return { escenas, tiempos, dur, posterAt: 4.75 };
}
