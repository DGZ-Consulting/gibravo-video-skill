// Motor de la mascota para los films de video-mascota. No depende del personaje: usa
//   window.Mascota = { targetPose(modo, t), renderInner(pose, {prefix, blink, t}), defsMarkup(prefix) }
// y la boca que prepara prepara-audio.mjs (window.__bocca por fotograma, window.__voce = tramos con voz).
// window.__cfg.boca: "volumen" (la boca se abre según el volumen: mouthOpen 0/1, mouthW, mouthH, como Pinino)
//                    "formas"  (6 bocas dibujadas: rest, small, smile, mid, wide, round; en silencio, cfg.reposo).
//
// Uso, en el <script> del index.html, después de crear tl:
//   MotoreMascota(tl, { svg: document.getElementById("pin-svg"), durata: 10,
//     modi: [[0, "wave"], [2, "idle"], [8.5, "cheer"]],          // estado desde el segundo indicado
//     guarda: [[a, b, { lookX: -4, lookY: 3, tilt: 6 }]] });       // opcional, solo si el personaje lo admite
window.MotoreMascota = function (tl, o) {
  const M = window.Mascota, cfg = window.__cfg || {};
  const B = window.__bocca || [], V = window.__voce || [];
  const FPS = cfg.fps || 30, PRE = cfg.prefijo || "m";
  const modi = o.modi, guarda = o.guarda || [];
  const DEFS = "<defs>" + M.defsMarkup(PRE) + "</defs>";
  const TAU = Math.PI * 2;
  const SCATTO = ["happy", "mouthOpen", "orbitHold"];
  const conOrbita = typeof M.targetPose(modi[0][1], 0).orbitSpeed === "number"; // Pinino: avión que gira

  function orbita(t) {
    // ángulo del avión: suma de la velocidad de cada estado, así no salta al cambiar
    let a = 2.2;
    for (let i = 0; i < modi.length; i++) {
      const da = modi[i][0], a2 = i + 1 < modi.length ? modi[i + 1][0] : Infinity;
      if (t <= da) break;
      const p = M.targetPose(modi[i][1], da);
      if (p.orbitHold) a = p.orbit; else a += p.orbitSpeed * (Math.min(t, a2) - da);
    }
    return a % TAU;
  }
  const pose0 = (m, t) => (conOrbita ? { ...M.targetPose(m, t), orbit: orbita(t) } : M.targetPose(m, t));
  function mescola(a, b, k) {
    const out = {};
    for (const key of Object.keys(b)) {
      const va = a[key], vb = b[key];
      if (SCATTO.includes(key) || typeof va !== "number" || typeof vb !== "number") out[key] = k < 0.5 ? va : vb;
      else if (key === "orbit") {
        let d = (vb - va) % TAU;
        if (d > Math.PI) d -= TAU;
        if (d < -Math.PI) d += TAU;
        out[key] = va + d * k;
      } else out[key] = va + (vb - va) * k;
    }
    return out;
  }
  function posa(t) {
    let i = 0;
    for (let k = 0; k < modi.length; k++) if (modi[k][0] <= t) i = k;
    let p = pose0(modi[i][1], t);
    const dt = t - modi[i][0];
    if (i > 0 && dt < 0.35) {
      const prima = conOrbita ? { ...M.targetPose(modi[i - 1][1], t), orbit: orbita(modi[i][0]) } : M.targetPose(modi[i - 1][1], t);
      p = mescola(prima, p, dt / 0.35);
    }
    for (const [a, b, g] of guarda) {
      const k = Math.max(0, Math.min(1, (t - a) / 0.3, (b - t) / 0.3));
      if (k > 0) for (const key of Object.keys(g)) if (typeof p[key] === "number") p[key] = p[key] + (g[key] - p[key]) * k;
    }
    const f = Math.round(t * FPS);
    const parla = V.some(([a, b]) => t >= a && t <= b);
    if (cfg.boca === "formas") {
      p.mouthOpen = parla ? B[f] || "rest" : cfg.reposo || "logo";
    } else if (parla) {
      const v = ((B[f - 1] || 0) + 2 * (B[f] || 0) + (B[f + 1] || 0)) / 4;
      if (v < 0.1) { p.mouthOpen = 0; p.mouthW = 6; p.mouthH = 2.5; }
      else { p.mouthOpen = 1; p.mouthW = 4 + 5 * v; p.mouthH = 2 + 9 * v; p.hop = (p.hop || 0) - v * 2.5; }
    }
    return p;
  }
  function disegna(t) {
    const fase = (t + 1.1) % 3.7;
    const blink = fase < 0.16 ? Math.abs(fase - 0.08) / 0.08 : 1;
    o.svg.innerHTML = DEFS + M.renderInner(posa(t), { prefix: PRE, blink, t });
  }
  tl.to({}, { duration: o.durata, onUpdate: () => disegna(tl.time()) }, 0);
  window.addEventListener("hf-seek", (e) => disegna(e.detail.time));
  disegna(0);
};
