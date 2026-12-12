// Oferta con precio: gancho → precio viejo tachado y precio nuevo → cierre. 9 s.
import { escenaGancho, escenaPrecio, escenaCierre } from "../scripts/lib.mjs";

export const campos = {
  etiqueta: "Texto corto de la píldora (p. ej. «Offerta», «Solo questa settimana»).",
  titulo1: "Primera línea del titular. Corta: 1–2 palabras.",
  titulo2: "Segunda línea, va resaltada en el color de acento. 1–2 palabras.",
  precioAntes: "Opcional. Precio anterior, sale tachado.",
  precio: "Precio nuevo, con moneda.",
  nota: "Opcional. Una línea bajo el precio (máx. 5 palabras).",
  cta: "Llamada del cierre. Usa \\n para partir en dos líneas.",
  ctaBoton: "Opcional. Texto del botón (p. ej. «Scrivici su WhatsApp»).",
  aviso: "Opcional. Marca pequeña en la esquina (p. ej. «Esempio»).",
};

export function construir(d, g, marca) {
  const tiempos = [0, 2.5, 6.2];
  const dur = 9;
  const escenas = [
    escenaGancho("e1", d, g, marca, tiempos[0], tiempos[1]),
    escenaPrecio("e2", d, g, marca, tiempos[1], tiempos[2]),
    escenaCierre("e3", d, g, marca, tiempos[2], dur),
  ];
  // El flyer estático es el momento del precio ya asentado.
  return { escenas, tiempos, dur, posterAt: 4.6 };
}
