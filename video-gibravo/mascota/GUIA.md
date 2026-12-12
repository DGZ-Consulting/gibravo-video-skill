# Pinino habla · vídeo narrado por la mascota

Pinino cuenta algo con su voz (ElevenLabs), con la boca sincronizada, sobre escenas con la marca. Motor:
HyperFrames. **Antes de escribir escenas, carga la skill `hyperframes`**: su contrato de render manda.

Esquema completo de `guion.json`: `references/guion.md` (los ejemplos de ahí son de otra marca; los datos de
Pinino son los de abajo).

## Pinino

| | |
|---|---|
| Script del personaje | `C:/GiBravo-Video/skill/video-gibravo/marca/pinino/pinino.global.js` (poses de referencia en `marca/pinino/pose/`) |
| Boca | `"volumen"`: se abre con el volumen de la voz |
| Modos | `idle`, `wave` (saluda), `think` (piensa), `cheer` (celebra), `guide` (habla o señala) |
| Voz | `"id": "8mQJDXosjyYXn4Apz2Lz"`, `"modelo": "eleven_v3"` |
| Pronunciación | En italiano, `"pronuncia": { "GiBravo": "Gibravo" }` (12/12/2026: la transcripción lo oye «Digibravo» o «DigBravo»; falta que lo confirme una persona). En español, `{ "GiBravo": "Yibravo" }` |

- **Pinino grande, solo sobre fondo blanco** (`paper` de la marca). Su cuerpo es del azul de GiBravo: sobre el
  fondo azul solo se ven la cara y la órbita. La plantilla trae la escena en azul: cuando Pinino está grande,
  pon el fondo de la escena en `#FFFFFF` y el texto en `#0A1F44` (`ink`). Sobre escenas azules, Pinino va
  pequeño en la esquina, sobre su disco blanco (`ANGOLO` y `#pin-disco` en `film/index.html`).
- **Créditos.** Cada voz, transcripción o música gasta créditos de ElevenLabs. Rehaz solo la escena que cambia
  (`voz.mjs . <id>`), y la música solo si la piden.

## Flujo

Scripts en `C:\GiBravo-Video\skill\video-gibravo\mascota\scripts\` (abajo, `<S>`). Todo se ejecuta dentro de la
carpeta del vídeo (`C:\GiBravo-Video\video\<AAAA-MM-tema>\`), donde está `guion.json`.

1. **Historia.** Más de 15 s: propón tres ideas distintas en dos líneas cada una y que elija. Luego escribe el
   texto exacto de cada escena y espera su OK. Frases cortas (2,3–2,6 palabras por segundo), Pinino habla en
   primera persona y de tú. La voz no lee lo que sale escrito: lo completa. **Ningún número que no haya dado la
   persona.**
2. **guion.json** con la marca, Pinino, la voz y las escenas (sin `inicio` todavía). Plantilla:
   `ejemplos/guion.ejemplo.json`. Para redes, `"formato": "9:16"`. `"16:9"` más `vertical.mjs` solo si también
   quieren el vídeo horizontal (web, YouTube).
3. **Voz:** `node "<S>\voz.mjs" .` → `audio/vo-*.mp3` y la duración de cada escena.
4. **Escuchar:** `node "<S>\escucha.mjs" . --lang it` transcribe cada audio. Si un nombre sale mal, cámbialo en
   `voz.pronuncia` o en la frase y rehaz esa escena. Tú no oyes: di qué tomas comprobaste solo por la transcripción.
5. **Tiempos:** pon `escenas[].inicio` con las duraciones de `voz.mjs` (0,3–0,6 s de aire entre escenas) y
   `duracion` del film, con al menos 1,5 s después de la última voz.
6. **Proyecto:** `node "<S>\nuevo.mjs" .` crea `film/` con la marca y Pinino. No pisa un `film/` que ya existe.
7. **Música** (opcional, si la piden y el vídeo dura más de 15 s): `node "<S>\musica.mjs" . "<descripción en
   inglés>, No vocals"`. Si traen una pista suya, solo si tiene licencia.
8. **Audio del film:** `node "<S>\prepara-audio.mjs" .` → boca por fotograma, voz y música en `film/index.html`,
   y el segundo en que empieza cada palabra. Repítelo cada vez que cambien voz, `inicio` o música.
9. **Escenas:** una por archivo en `film/compositions/`, montadas en `film/index.html`. Cada aparición, en el
   segundo de la palabra que la nombra. En `index.html` decides dónde está Pinino (`GRANDE` al presentar,
   `ANGOLO` con disco mientras se ve contenido) y sus `modi`. En 9:16 la plantilla pone a Pinino a la izquierda:
   ponlo abajo al centro y el texto arriba, dentro de la banda y = 200–1330. Pocas escenas (2–4) y sencillas:
   cada vuelta gasta tiempo y uso de Claude.
10. **Comprobar:** dentro de `film/`, `npx --yes hyperframes@0.10.15 check` (cero errores) y
    `npx --yes hyperframes@0.10.15 snapshot --at <segundos>` en cada escena. Mira las imágenes.
11. **Render:** dentro de `film/`, `npx --yes hyperframes@0.10.15 render --output ../entrega/<nombre>-9x16.mp4`.
    Comprueba con `ffprobe` que hay vídeo y audio y la duración.
12. **Vertical** (solo si el film es 16:9): `vertical` en `guion.json` (ver `references/guion.md`),
    `node "<S>\vertical.mjs" .`, check, snapshots y render dentro de `film-9x16/`.

Después, revisa como dice `SKILL.md` § 2 y entrega.
