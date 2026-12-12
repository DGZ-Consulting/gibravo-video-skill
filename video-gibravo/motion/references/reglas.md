# Reglas de motion-marca

Salen de la prueba de estilo «Poster» aprobada por Mirko (nov. 2026), de las lecciones del
estudio y de lo mejor de varias skills de motion (video-director, take-one, rossark-motion,
huashu-motion). Cada regla dice por qué, para poder decidir bien en un caso nuevo.

## Formato y zonas seguras

| Formato | Lienzo | Banda de contenido | Por qué |
|---|---|---|---|
| 9:16 | 1080×1920 | 200–1330 para texto; hasta 1560 solo mascota o decoración | Instagram y TikTok tapan arriba (barra) y abajo (pie, botones) |
| 4:5 | 1080×1350 | 80–1290 | Post: sin interfaz encima |
| 1:1 | 1080×1080 | 60–1030 | Igual; la letra baja al 74 % |

Nada que haya que leer por debajo de 28 px. Un 9:16 no se "encoge" a 1:1: `geo(fmt)` recoloca.

## Lectura

- **Fotograma 0 = gancho completo.** WhatsApp e Instagram usan el primer fotograma de
  miniatura. Nunca negro, nunca solo el logo. En el gancho solo se mueve un detalle (el
  resaltado), no la entrada del titular.
- **Titular: 1–2 palabras por línea.** `encaja()` baja la letra si no cabe, pero un titular
  largo queda pequeño y pierde el estilo Poster: recorta el texto.
- **Texto del gancho ≥ 84 px y llamada ≥ 48 px** en un lienzo de 1080 de ancho.
- **Una línea aguanta 0,5 s + 0,3 s por palabra**; la última, al menos 2 s. El verificador
  avisa (`line_unread`) si no llega.
- **Contraste ≥ 4,5** entre texto y fondo. `leerMarca` elige la tinta que mejor se lee sobre
  el acento y avisa si la marca no tiene ninguna que llegue.

## Movimiento

- **Llegar lento, salir rápido.** Entradas con cola larga (`expo.out`, `power4.out`, 0,4–0,55 s);
  salidas un 40–50 % más cortas (`power3.in`, 0,3 s).
- **Un titular que ha aterrizado se queda quieto.** Nada de respirar, flotar o latir en textos:
  es lo que hace que un vídeo parezca generado.
- **Solapar.** El siguiente elemento empieza cuando el anterior va por el 30–50 %.
- **Variar las entradas.** No todo entra subiendo y fundiendo.
- **Una novedad cada 2–4 s.** Si una escena dura más, algo dentro tiene que cambiar.
- **Todo es función del tiempo de la línea de tiempo.** Sin `Math.random()` sin semilla, sin
  temporizadores: así cada render es idéntico.

## Mascota

- **Nunca directamente sobre el fondo ni sobre el acento.** Suele compartir colores con la
  marca y desaparece ella o una parte (a Pinino se le pierde la órbita sobre naranja). Va
  sobre un disco del color de papel; en el cierre, que ya es papel, el disco se apaga.
- **Actúa, no decora.** Un estado por escena con sentido: saluda en el gancho, piensa en las
  plazas, celebra el precio, guía en el cierre.
- **Un solo reloj.** La pose es función pura del tiempo; los estados se funden en 0,35 s.
- **Nunca se congela.** Respira y parpadea aunque no pase nada. El parpadeo dura lo bastante
  para verse (0,16 s) y va a tiempos fijos.
- **Sin mascota**, el isotipo ocupa su sitio sobre el disco, quieto.

Contrato del script de mascota (`marca.json` → `mascota.script`): un script clásico que deja
`window.Mascota = { targetPose(modo, t), renderInner(pose, { prefix, blink, t }), defsMarkup(prefix) }`,
dibujada en una rejilla 200×200, con los modos `idle`, `wave`, `think`, `cheer`, `guide`.

## Sonido

- **Pocos y exactos**: un silbido corto en cada cambio de escena, un golpe cuando cae el
  precio, un «pop» cuando aparece el botón. Demasiados suenan a plantilla.
- **El pico llega un fotograma después de la imagen.** Un sonido adelantado se nota antes que
  uno atrasado.
- **Música**: solo una pista real que entregue el usuario. La música sintetizada ya fue
  rechazada («está malísima»). Sin pista, la pieza va solo con efectos.
- El sonido se **mide** (`npx hyperframes audio <video> --json`), no se oye: dilo al entregar.

## Entrega

- MP4 H.264 por formato y, con `--jpg`, el flyer estático del momento clave (`posterAt` de la
  plantilla), 4:4:4, calidad máxima.
- Los ejemplos llevan `datos.aviso` («Esempio», «Ejemplo») hasta que el cliente dé datos reales.
- La carpeta de trabajo (proyectos HyperFrames) no se entrega ni se versiona.

## Revisión

Antes de enseñar nada, con fotogramas del MP4 a ≈360 px de ancho:

1. ¿El primer fotograma dice ya de qué va?
2. ¿Se lee cada texto a ese tamaño? ¿Algo se sale o se pisa?
3. ¿La mascota está entera y sobre su disco?
4. ¿El precio es el dato más grande de su escena?
5. ¿El cierre tiene logo, llamada y un solo botón?
6. ¿Cada formato está recompuesto, no recortado?

Lo que solo se ve en movimiento (ritmo, brusquedad) lo juzga el usuario: enséñaselo y pregúntale.
