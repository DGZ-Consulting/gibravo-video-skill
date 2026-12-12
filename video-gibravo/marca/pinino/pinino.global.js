// Generato da scripts/branding/esporta-pinino.mjs: non modificare a mano.
window.Mascota = (function () {
// Generato da scripts/branding/esporta-loghi.mjs: non modificare a mano.
const SHAPES = {
  "orbita": "M533.81,68.18l-6.63,2.18a31,31,0,0,0-10.06,5.3c-8.1,6.55-10,14.94-7.25,24.67,2.93,10.55,8.86,19.34,16.09,27.36,20.83,23.1,46.22,39.61,74.58,51.88a254.12,254.12,0,0,0,53.2,16.82c13.31,2.54,26.59,2.25,39.22-3.24,8.25-3.58,13.92-9.76,15.65-18.91.83-4.35-.11-8.56-1.6-12.65-1-2.58-2-5.13-3-7.72.59-.38.89.11,1.16.46,8.6,11.12,12.92,23.37,9.53,37.5-1.35,5.66-4.87,9.88-9.6,13.14-8.76,6-18.64,8.2-29.08,8.77-24.36,1.33-47.5-3.93-70.1-12.5-27.39-10.39-52.73-24.3-75.08-43.39-11-9.42-21.12-19.69-28.9-32-5.37-8.52-9.05-17.65-9.19-27.89-.15-11.15,5.4-18.91,14.87-24.17C515.71,69.27,524.5,67.72,533.81,68.18Z",
  "punta": "M624.88,272.4c-.9-.18-1.35-.91-1.86-1.56a306.85,306.85,0,0,1-19.51-28c-9.53-15.29-18.89-30.69-27-46.8-.33-.65-1.09-1.32-.41-2.05s1.38.07,2,.39c19.45,9.8,39.55,17.73,61.19,21.22A110.93,110.93,0,0,0,664,216.94c1.89-.11,2,.48,1.34,2a131.15,131.15,0,0,1-13,21c-8,10.89-16.8,21-25.66,31.17C626.2,271.66,625.75,272.34,624.88,272.4Z",
  "pin": "M710.59,70.63C704.47,32.69,670.5,1.11,629.89,0A93.84,93.84,0,0,0,609,1.6c-15.46,3.09-29.63,9.06-41.16,20-21.5,20.44-29.12,45.95-26,74.92,1.67,15.36,6.18,30.1,11.43,44.61a25,25,0,0,0,9.94,12.69,248.83,248.83,0,0,0,63.49,30.53c13.82,4.33,27.88,7.33,41.82,7.49,1.87,0,3.12,0,4.37,0s2.64-.16,3.95-.14a2.91,2.91,0,0,0,3.05-2c10.91-24.38,20.78-49.13,27.49-75C711.22,100.21,713,85.6,710.59,70.63Zm-83.84,67.31A57.25,57.25,0,0,1,569.58,80.7c0-31.84,25.68-57.27,57.82-57.25,31.63,0,56.81,25.74,56.79,58C684.17,112.59,658.39,137.94,626.75,137.94Z",
  "aereo": "M652.23,79.39c2.67-1.73,4-1.47,6.13,1.08,1.33,1.59,1.23,3.37-.54,5.18-1.05,1.07-1.3,2-.49,3.29.48.75.84,1.59,1.28,2.38.65,1.18,1,2.29,3,1.46s3.34.9,4.39,2.42c1,1.36.6,2.61-.61,3.67-1.52,1.34-1.5,2.85-.47,4.47a15.05,15.05,0,0,0,1,1.6c2.93,3.42,2.16,6.9.24,10.42-1.39,2.55-2.36,2.73-4.37.66-5.72-5.86-11.39-11.77-17.11-17.64A106.27,106.27,0,0,0,633,88c-1-.74-1.38-.5-1.92.37-3.6,5.82-8.23,10.81-13,15.71a3,3,0,0,0-.52,4c2.19,4,4.17,8.14,6.36,12.15a3.89,3.89,0,0,1-.27,4.7c-2.84,4.24-3.43,3.49-6.15,0-2.44-3.1-5.23-5.93-7.85-8.9-2-2.24-2.19-2.34-4.39-.17-1.43,1.41-2.7,1.35-4.26.39a2.63,2.63,0,0,1-1.2-3.7c1.54-3.65,1.69-3.32-2.18-5-4-1.8-8.11-3.59-12.21-5.28-1.61-.66-1.91-1.42-1-3,2-3.52,4-4.42,7.92-3.29s8.2,1.38,12.29,2.11c1.38.25,2-.69,2.52-1.71a144.23,144.23,0,0,1,7.91-13.19,42,42,0,0,1,3-4c.94-1.06.84-1.54-.35-2.36-6.94-4.79-14.52-8.38-22.08-12-4.38-2.09-8.72-4.26-13-6.43-2.77-1.4-2.91-2.53-.57-4.62,1-.92,2.19-1.7,3.23-2.63a3.44,3.44,0,0,1,3.27-.78c2.31.48,4.63.88,6.94,1.38,1.24.28,2.23.07,2.78-1.14.66-1.46,1.55-2.56,3.32-2.17,2,.43,3.53,1.56,3.87,3.59.21,1.27.74,1.63,1.82,1.73a5.31,5.31,0,0,1,1.43.26c2.4.87,4,.37,4.95-2.25a2.46,2.46,0,0,1,4-1.07c1.61,1.16,4.19,1.84,3,4.86-.23.61.59.82,1.14.91,3.21.57,6.42,1.11,9.63,1.7A2.52,2.52,0,0,0,634.23,57c2.8-4,5.78-7.82,8.49-11.85,3.1-4.62,7.65-5.6,12.7-5.6A1.79,1.79,0,0,1,657.2,41c1.86,5.17,1.67,10-2,14.47-2.93,3.6-5.53,7.47-8.27,11.22-.47.63-.91,1.25-.45,2.08Z"
};
// Pinino, la mascotte di GiBravo: il pin del logo con il viso.
// Modulo puro (niente React, niente DOM): geometria e pose. Lo usano il componente
// <Pinino /> e lo script che esporta gli SVG fermi, così la forma ha una sola fonte.


const BLU = "#004ba5";
const ARANCIONE = "#ff7d08";
const NOTTE = "#0a1f44";

const MODES = ["idle", "wave", "think", "cheer", "sleep", "guide"];
const FILE_NAMES = {
  idle: "riposo",
  wave: "saluta",
  think: "pensa",
  cheer: "festeggia",
  sleep: "dorme",
  guide: "guida",
};
/** Istante usato per le pose ferme (export e reduced motion). */
const REST_T = 0.6;

// I tracciati del logo stanno in un viewBox 1133×279; il simbolo occupa x493–716, y0–273.
// Lo portiamo sulla griglia 200×200 con il pin centrato su x=100.
const S = 0.66;
const LOGO = `translate(-313.5 10) scale(${S})`;
// Centro del cerchio bianco del pin (dove nel logo c'è l'aereo), in griglia.
const FACE = { x: 99.7, y: 66.4, r: 38.5 };
// L'aereo gira su un'ellisse che segue la fascia arancione.
const ORBIT = { cx: 82, cy: 103, rx: 84, ry: 33, rot: (27 * Math.PI) / 180 };
const PLANE_CENTER = { x: 623.5, y: 84 };
const PLANE_HEADING = -40; // direzione del muso nel logo, in gradi
const PIVOT = { x: 100, y: 150 };
const FLOOR = 192;

const n = (v) => (Math.round(v * 100) / 100).toString();

/** Posa obiettivo dello stato `mode` al secondo `t`. Stato sconosciuto → riposo. */
function targetPose(mode, t) {
  const p = {
    tilt: 0,
    hop: 0,
    lookX: Math.sin(t * 0.6) * 2,
    lookY: Math.sin(t * 0.43),
    eyeOpen: 1,
    happy: 0,
    mouthW: 7,
    mouthH: 4,
    mouthOpen: 0,
    orbit: 2.2,
    orbitSpeed: 1.2,
    orbitHold: 0,
    breath: Math.sin(t * 1.85) * 0.016,
    bounce: 0,
    hopWave: -Math.abs(Math.sin(t * 5.2)) * 14,
    squashWave: -(1 - Math.abs(Math.sin(t * 5.2))) * 0.07,
    dots: 0,
    zzz: 0,
    spark: 0,
  };
  switch (mode) {
    case "wave":
      p.tilt = Math.sin(t * 3.2) * 6;
      p.lookX = 0;
      p.mouthW = 8;
      p.mouthH = 8;
      p.mouthOpen = 1;
      p.orbit = 1.2;
      p.orbitSpeed = 5;
      break;
    case "think":
      p.tilt = -6;
      p.lookX = 3.5;
      p.lookY = -3.5;
      p.mouthW = 4.5;
      p.mouthH = 0.5;
      p.orbitSpeed = 0.7;
      p.dots = 1;
      break;
    case "cheer": {
      p.bounce = 1;
      p.hop = p.hopWave;
      p.breath = p.squashWave;
      p.lookX = 0;
      p.happy = 1;
      p.mouthW = 9;
      p.mouthH = 10;
      p.mouthOpen = 1;
      p.orbit = 0.9;
      p.orbitSpeed = 6;
      p.spark = 1;
      break;
    }
    case "sleep":
      p.tilt = 8;
      p.lookX = 0;
      p.lookY = 2;
      p.eyeOpen = 0.1;
      p.mouthW = 3;
      p.mouthH = 3;
      p.orbit = 2.6;
      p.orbitSpeed = 0.25;
      p.breath = Math.sin(t * 1.1) * 0.03;
      p.zzz = 1;
      break;
    case "guide":
      p.tilt = -8;
      p.lookX = 4;
      p.lookY = -0.5;
      p.mouthW = 7.5;
      p.mouthH = 5.5;
      p.orbit = 0.16;
      p.orbitSpeed = 0;
      p.orbitHold = 1;
      break;
    default:
      break;
  }
  return p;
}

const SNAP = ["happy", "mouthOpen", "orbitHold", "orbitSpeed", "hopWave", "squashWave"];
// Derivati da `bounce`, così entrare e uscire da «festeggia» non fa scatti.
const DERIVED = ["orbit", "hop", "breath"];
const TAU = Math.PI * 2;

/** Un passo verso `target`. Non muta gli argomenti; `dt` in secondi, limitato a 0–0,05. */
function stepPose(current, target, dt) {
  const d = Number.isFinite(dt) ? Math.min(0.05, Math.max(0, dt)) : 0;
  const k = 1 - Math.pow(0.001, d * 1.6);
  const next = { ...current };
  for (const key of Object.keys(target)) {
    if (DERIVED.includes(key)) continue;
    next[key] = SNAP.includes(key) ? target[key] : current[key] + (target[key] - current[key]) * k;
  }
  next.hop = target.hopWave * next.bounce;
  // Respiro: quello dello stato quando è fermo, lo schiacciamento del salto quando festeggia.
  const calm = target.bounce ? 0 : target.breath;
  const wanted = calm * (1 - next.bounce) + target.squashWave * next.bounce;
  next.breath = current.breath + (wanted - current.breath) * (1 - Math.pow(0.001, d * 8));
  if (target.orbitHold) {
    // Si ferma nel punto indicato prendendo la strada più corta.
    let diff = (target.orbit - current.orbit) % TAU;
    if (diff > Math.PI) diff -= TAU;
    if (diff < -Math.PI) diff += TAU;
    next.orbit = current.orbit + diff * k * 1.5;
  } else {
    next.orbit = (current.orbit + target.orbitSpeed * d) % TAU;
  }
  return next;
}

/** I tracciati riusati: vanno una volta in <defs>, poi `renderInner` li richiama con <use>. */
function defsMarkup(prefix = "pn") {
  return (
    `<path id="${prefix}-pin" d="${SHAPES.pin}"/>` +
    `<path id="${prefix}-punta" d="${SHAPES.punta}"/>` +
    `<path id="${prefix}-orbita" d="${SHAPES.orbita}"/>` +
    `<path id="${prefix}-aereo" d="${SHAPES.aereo}"/>` +
    `<path id="${prefix}-stella" d="M0 -8 Q0 0 8 0 Q0 0 0 8 Q0 0 -8 0 Q0 0 0 -8 Z"/>` +
    `<path id="${prefix}-z" d="M0 0 H8 L0 10 H8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  );
}

function planeMarkup(prefix, a) {
  const lx = ORBIT.rx * Math.cos(a);
  const ly = ORBIT.ry * Math.sin(a);
  const c = Math.cos(ORBIT.rot);
  const s = Math.sin(ORBIT.rot);
  const x = ORBIT.cx + lx * c - ly * s;
  const y = ORBIT.cy + lx * s + ly * c;
  // Tangente dell'ellisse, verso di marcia.
  const tx = -ORBIT.rx * Math.sin(a);
  const ty = ORBIT.ry * Math.cos(a);
  const heading = (Math.atan2(tx * s + ty * c, tx * c - ty * s) * 180) / Math.PI;
  return (
    `<use href="#${prefix}-aereo" fill="${BLU}" stroke="#fff" stroke-width="9" stroke-linejoin="round" paint-order="stroke" ` +
    `transform="translate(${n(x)} ${n(y)}) rotate(${n(heading - PLANE_HEADING)}) scale(0.27) translate(${-PLANE_CENTER.x} ${-PLANE_CENTER.y})"/>`
  );
}

function faceMarkup(pose, blink) {
  const eyeY = FACE.y - 5;
  const open = Math.max(0.08, pose.eyeOpen * blink);
  let out =
    `<circle cx="${n(FACE.x - 22)}" cy="${n(FACE.y + 8)}" r="5.5" fill="${ARANCIONE}" opacity="0.35"/>` +
    `<circle cx="${n(FACE.x + 22)}" cy="${n(FACE.y + 8)}" r="5.5" fill="${ARANCIONE}" opacity="0.35"/>`;
  for (const dx of [-13, 13]) {
    const x = FACE.x + dx;
    if (pose.happy >= 0.5) {
      out += `<path d="M${n(x - 6.5)} ${n(eyeY + 2)} Q${n(x)} ${n(eyeY - 8)} ${n(x + 6.5)} ${n(eyeY + 2)}" fill="none" stroke="${NOTTE}" stroke-width="3.4" stroke-linecap="round"/>`;
    } else {
      const ex = x + pose.lookX;
      const ey = eyeY + pose.lookY;
      out += `<ellipse cx="${n(ex)}" cy="${n(ey)}" rx="5.6" ry="${n(8.2 * open)}" fill="${NOTTE}"/>`;
      if (open > 0.5) out += `<circle cx="${n(ex + 1.8)}" cy="${n(ey - 2.8)}" r="2" fill="#fff"/>`;
    }
  }
  const mx = FACE.x + pose.lookX * 0.4;
  const my = FACE.y + 12;
  const w = pose.mouthW;
  const h = pose.mouthH;
  if (pose.zzz > 0.5) {
    out += `<ellipse cx="${n(mx)}" cy="${n(my + 2)}" rx="${n(w)}" ry="${n(h)}" fill="${NOTTE}"/>`;
  } else {
    const d = `M${n(mx - w)} ${n(my)} Q${n(mx)} ${n(my + h * 1.6)} ${n(mx + w)} ${n(my)}`;
    out +=
      pose.mouthOpen >= 0.5
        ? `<path d="${d} Z" fill="${NOTTE}" stroke="${NOTTE}" stroke-width="3" stroke-linejoin="round"/>`
        : `<path d="${d}" fill="none" stroke="${NOTTE}" stroke-width="3" stroke-linecap="round"/>`;
  }
  return out;
}

function fxMarkup(prefix, pose, t) {
  let out = "";
  if (pose.dots > 0.02) {
    out += `<g opacity="${n(pose.dots)}">`;
    for (let i = 0; i < 3; i++) {
      const pulse = 0.4 + 0.6 * Math.max(0, Math.sin(t * 4 - i * 0.9));
      out += `<circle cx="${150 + i * 12}" cy="${34 - i * 8}" r="${3.5 + i}" fill="${BLU}" opacity="${n(pulse)}"/>`;
    }
    out += "</g>";
  }
  if (pose.zzz > 0.02) {
    const drift = Math.sin(t * 1.2) * 3;
    out += `<g opacity="${n(pose.zzz)}" stroke="${BLU}" transform="translate(0 ${n(drift)})">`;
    [
      [150, 40, 1, 2.6],
      [163, 24, 1.4, 2.2],
      [180, 4, 1.9, 1.9],
    ].forEach(([x, y, s, sw]) => {
      out += `<use href="#${prefix}-z" stroke-width="${sw}" transform="translate(${x} ${y}) scale(${s})"/>`;
    });
    out += "</g>";
  }
  if (pose.spark > 0.02) {
    out += `<g opacity="${n(pose.spark)}" fill="${ARANCIONE}">`;
    [
      [20, 36, 1],
      [180, 30, 1.3],
      [14, 126, 0.8],
      [184, 150, 0.9],
    ].forEach(([x, y, s], i) => {
      const scale = s * (0.6 + 0.5 * Math.abs(Math.sin(t * 5 + i * 1.3)));
      out += `<use href="#${prefix}-stella" transform="translate(${x} ${y}) rotate(${n(t * 60 + i * 40)}) scale(${n(scale)})"/>`;
    });
    out += "</g>";
  }
  return out;
}

/**
 * Il disegno dentro l'<svg> (senza <defs>). `blink` 0–1 chiude gli occhi, `t` muove gli effetti.
 * @param {object} pose
 * @param {{ prefix?: string, blink?: number, t?: number }} [opts]
 */
function renderInner(pose, opts = {}) {
  const prefix = opts.prefix ?? "pn";
  const blink = opts.blink ?? 1;
  const t = opts.t ?? REST_T;
  const lift = Math.min(1, -pose.hop / 20);
  const sx = 1 - pose.breath;
  const sy = 1 + pose.breath;
  const front = Math.sin(pose.orbit) > 0;
  const plane = planeMarkup(prefix, pose.orbit);
  return (
    `<ellipse cx="100" cy="${FLOOR}" rx="${n(30 * (1 - lift * 0.3))}" ry="${n(5 * (1 - lift * 0.3))}" fill="${NOTTE}" opacity="0.14"/>` +
    `<g transform="translate(0 ${n(pose.hop)}) rotate(${n(pose.tilt)} ${PIVOT.x} ${PIVOT.y}) translate(100 ${FLOOR}) scale(${n(sx)} ${n(sy)}) translate(-100 ${-FLOOR})">` +
    (front ? "" : plane) +
    `<circle cx="${FACE.x}" cy="${FACE.y}" r="${FACE.r}" fill="#fff"/>` +
    `<g transform="${LOGO}">` +
    `<use href="#${prefix}-pin" fill="${BLU}"/>` +
    `<use href="#${prefix}-punta" fill="${BLU}"/>` +
    `<use href="#${prefix}-orbita" fill="${ARANCIONE}"/>` +
    `</g>` +
    faceMarkup(pose, blink) +
    (front ? plane : "") +
    `</g>` +
    fxMarkup(prefix, pose, t)
  );
}

/** SVG completo e autonomo di una posa. */
function renderSvg(pose, opts = {}) {
  const size = opts.size ?? 200;
  const title = opts.title ?? "Pinino";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="${title}">` +
    `<defs>${defsMarkup("pn")}</defs>` +
    renderInner(pose, { prefix: "pn", t: opts.t }) +
    `</svg>`
  );
}

return { targetPose, renderInner, defsMarkup };
})();
