// Prueba de instalación: gancho → cierre, 6 s. La usa herramientas/probar.mjs; no es para piezas reales.
// Escrita a mano en este paquete (no viene de motion-marca): sincronizar.mjs no la toca.
import { escenaGancho, escenaCierre } from "../scripts/lib.mjs";

export const campos = {
  etiqueta: "Píldora.",
  titulo1: "Primera línea del titular.",
  titulo2: "Segunda línea, resaltada.",
  cta: "Llamada del cierre (\\n para dos líneas).",
  aviso: "Marca pequeña en la esquina.",
};

export function construir(d, g, marca) {
  const tiempos = [0, 2.5];
  const dur = 6;
  const escenas = [escenaGancho("e1", d, g, marca, tiempos[0], tiempos[1]), escenaCierre("e2", d, g, marca, tiempos[1], dur)];
  return { escenas, tiempos, dur, posterAt: 1.5 };
}
