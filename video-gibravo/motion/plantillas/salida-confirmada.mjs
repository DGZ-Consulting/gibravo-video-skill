// Salida confirmada: gancho → tres detalles en fichas → precio → cierre. 10,5 s.
import { escenaGancho, escenaDetalles, escenaPrecio, escenaCierre } from "../scripts/lib.mjs";

export const campos = {
  etiqueta: "Píldora (p. ej. «Partenza confermata»).",
  titulo1: "Primera línea del titular (destino). 1–2 palabras.",
  titulo2: "Segunda línea, resaltada. 1–2 palabras.",
  detalles: "Hasta 3 objetos { titulo, sub?, icono? }. `icono` es la ruta a un SVG; sin él sale un número.",
  precio: "Precio, con moneda (p. ej. «da 489 €»).",
  nota: "Opcional. Una línea bajo el precio.",
  cta: "Llamada del cierre (\\n para dos líneas).",
  ctaBoton: "Opcional. Texto del botón.",
  aviso: "Opcional. Marca pequeña en la esquina.",
};

export function construir(d, g, marca) {
  const tiempos = [0, 2.4, 5.6, 7.9];
  const dur = 10.5;
  const escenas = [
    escenaGancho("e1", d, g, marca, tiempos[0], tiempos[1]),
    escenaDetalles("e2", d, g, marca, tiempos[1], tiempos[2]),
    escenaPrecio("e3", d, g, marca, tiempos[2], tiempos[3]),
    escenaCierre("e4", d, g, marca, tiempos[3], dur),
  ];
  // El flyer estático es el gancho: destino y «confirmada».
  return { escenas, tiempos, dur, posterAt: 1.6 };
}
