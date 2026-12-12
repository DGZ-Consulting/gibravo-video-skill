// Últimas plazas: gancho → rejilla que se llena y contador → precio → cierre. 10,5 s.
import { escenaGancho, escenaPlazas, escenaPrecio, escenaCierre } from "../scripts/lib.mjs";

export const campos = {
  etiqueta: "Píldora (p. ej. «Ultimi posti»).",
  titulo1: "Primera línea del titular. 1–2 palabras.",
  titulo2: "Segunda línea, resaltada. 1–2 palabras.",
  total: "Plazas totales (4–40). Mejor múltiplo de 5.",
  libres: "Plazas que quedan: salen en el color de acento.",
  textoPlazas: "Texto tras el número (p. ej. «posti rimasti»).",
  precioAntes: "Opcional. Precio anterior, tachado.",
  precio: "Precio, con moneda.",
  nota: "Opcional. Una línea bajo el precio.",
  cta: "Llamada del cierre (\\n para dos líneas).",
  ctaBoton: "Opcional. Texto del botón.",
  aviso: "Opcional. Marca pequeña en la esquina.",
};

export function construir(d, g, marca) {
  const tiempos = [0, 2.4, 5.2, 7.9];
  const dur = 10.5;
  const escenas = [
    escenaGancho("e1", d, g, marca, tiempos[0], tiempos[1]),
    escenaPlazas("e2", d, g, marca, tiempos[1], tiempos[2]),
    escenaPrecio("e3", d, g, marca, tiempos[2], tiempos[3]),
    escenaCierre("e4", d, g, marca, tiempos[3], dur),
  ];
  // El flyer estático es la rejilla con el contador ya en su número final.
  return { escenas, tiempos, dur, posterAt: 4.7 };
}
