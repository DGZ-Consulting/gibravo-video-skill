/**
 * Labios de la Chola: convierte palabras (con o sin tiempos) en una secuencia de bocas.
 *
 * Adaptado del lip-sync de la mascota de espeak, pero para italiano y español, que se leen
 * casi como se escriben: cada vocal es una boca y las consonantes se agrupan en pocas formas.
 *
 * Bocas: 'rest' (cerrada), 'small', 'smile' (i, e cerrada), 'mid', 'wide' (a), 'round' (o, u).
 */

/** @typedef {'rest'|'small'|'smile'|'mid'|'wide'|'round'} Boca */
/** @typedef {{ word: string, offsetMs: number, durationMs: number }} TiempoPalabra */
/** @typedef {{ atMs: number, shape: Boca }} ClaveBoca */

// Grupos de letras que suenan como una sola boca (se prueban antes que las letras sueltas)
const GRUPOS = [
  ['gli', ['smile']], ['gn', ['small']], ['ch', ['small']], ['gh', ['small']], ['sc', ['small']],
  ['qu', ['round']], ['gu', ['round']], ['ll', ['smile']], ['rr', ['small']],
  ['ai', ['wide', 'smile']], ['ei', ['mid', 'smile']], ['oi', ['round', 'smile']],
  ['au', ['wide', 'round']], ['eu', ['mid', 'round']], ['ia', ['smile', 'wide']],
  ['io', ['smile', 'round']], ['ie', ['smile', 'mid']], ['ua', ['round', 'wide']],
  ['uo', ['round']], ['ue', ['round', 'mid']],
];

const LETRA = {
  a: 'wide', e: 'mid', i: 'smile', o: 'round', u: 'round', y: 'smile',
  b: 'rest', m: 'rest', p: 'rest',
  f: 'small', v: 'small', w: 'round',
};

const ABIERTAS = new Set(['wide', 'mid', 'smile', 'round']);
/** Las vocales duran más que las consonantes dentro de una palabra */
const peso = (s) => (ABIERTAS.has(s) ? 2.2 : s === 'rest' ? 1.2 : 1);

const sinAcentos = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Bocas de una palabra, en orden. */
export function palabraABocas(raw) {
  let w = sinAcentos(String(raw).toLowerCase()).replace(/ñ/g, 'n').replace(/[^a-z]/g, '');
  if (!w) return /[0-9]/.test(raw) ? ['mid', 'small'] : [];
  w = w.replace(/^h/, '').replace(/([^aeiou])\1/g, '$1'); // h muda inicial, consonantes dobles
  const bocas = [];
  let i = 0;
  while (i < w.length) {
    const g = GRUPOS.find(([grupo]) => w.startsWith(grupo, i));
    if (g) { bocas.push(...g[1]); i += g[0].length; }
    else { bocas.push(LETRA[w[i]] ?? 'small'); i += 1; }
  }
  return bocas;
}

/** Por debajo de esto una boca parpadea en vez de verse: se funde con la anterior. */
const MIN_MS = 55;
/** Pausa entre palabras a partir de la cual se cierra la boca. */
const PAUSA_MS = 90;

/**
 * Secuencia de bocas para un audio. `rate` = velocidad a la que suena respecto a los tiempos.
 * Siempre empieza y acaba en reposo.
 * @param {TiempoPalabra[]} palabras
 * @returns {ClaveBoca[]}
 */
export function lineaDeBocas(palabras, rate = 1) {
  const k = rate > 0 ? 1 / rate : 1;
  const claves = [{ atMs: 0, shape: 'rest' }];
  const poner = (atMs, shape) => {
    const ult = claves[claves.length - 1];
    if (ult.shape === shape) return;
    if (atMs - ult.atMs < MIN_MS && claves.length > 1) {
      ult.shape = shape;
      if (claves[claves.length - 2].shape === shape) claves.pop();
      return;
    }
    claves.push({ atMs: Math.round(atMs), shape });
  };
  const habladas = palabras.filter((p) => /[\p{L}0-9]/u.test(p.word) && p.durationMs > 0);
  habladas.forEach((p, idx) => {
    const ini = p.offsetMs * k;
    const dur = Math.max(60, p.durationMs * k);
    const bocas = palabraABocas(p.word);
    if (!bocas.length) return;
    const total = bocas.reduce((s, b) => s + peso(b), 0);
    let t = ini;
    for (const b of bocas) { poner(t, b); t += (dur * peso(b)) / total; }
    const fin = ini + dur;
    const sig = habladas[idx + 1];
    if (!sig || sig.offsetMs * k - fin >= PAUSA_MS) poner(fin, 'rest');
  });
  const ult = claves[claves.length - 1];
  if (ult.shape !== 'rest') claves.push({ atMs: ult.atMs + MIN_MS * 2, shape: 'rest' });
  return claves;
}

/**
 * Tiempos estimados para un texto sin audio (o con voz del navegador): ~70 ms por letra,
 * pausas en comas y puntos.
 * @returns {TiempoPalabra[]}
 */
export function tiemposEstimados(texto, msPorLetra = 70) {
  const out = [];
  let t = 0;
  for (const m of String(texto).matchAll(/[\p{L}0-9']+|[.,;:!?¿¡]/gu)) {
    const tok = m[0];
    if (/^[.;:!?]$/.test(tok)) { t += 380; continue; }
    if (/^[,¿¡]$/.test(tok)) { t += 200; continue; }
    const dur = Math.max(140, tok.length * msPorLetra);
    out.push({ word: tok, offsetMs: t, durationMs: dur });
    t += dur + 60;
  }
  return out;
}

/** Boca que toca en el instante `ms` (búsqueda binaria). */
export function bocaEn(claves, ms) {
  if (!claves.length || ms < claves[0].atMs) return 'rest';
  let lo = 0, hi = claves.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (claves[mid].atMs <= ms) lo = mid; else hi = mid - 1;
  }
  return claves[lo].shape;
}

export const finDeLinea = (claves) => (claves.length ? claves[claves.length - 1].atMs : 0);
