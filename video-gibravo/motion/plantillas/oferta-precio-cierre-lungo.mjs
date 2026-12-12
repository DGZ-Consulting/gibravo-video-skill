// Variante local de «oferta-precio» (motion-marca): idéntica, con el cierre 0,5 s más largo (9,5 s).
// El botón lleva el número de WhatsApp y la última línea necesita ≥ 2 s en pantalla
// (aviso line_unread de hyperframes check). Uso: "plantilla" con el nombre de este archivo sin .mjs.
import { escenaGancho, escenaPrecio, escenaCierre } from "../scripts/lib.mjs";
export { campos } from "./oferta-precio.mjs";

export function construir(d, g, marca) {
  const tiempos = [0, 2.5, 6.2];
  const dur = 9.5;
  const escenas = [
    escenaGancho("e1", d, g, marca, tiempos[0], tiempos[1]),
    escenaPrecio("e2", d, g, marca, tiempos[1], tiempos[2]),
    escenaCierre("e3", d, g, marca, tiempos[2], dur),
  ];
  return { escenas, tiempos, dur, posterAt: 4.6 };
}
