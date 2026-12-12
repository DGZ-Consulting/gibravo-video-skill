# guion.json

Un archivo por pieza, en `<proyecto-del-cliente>/media/video-mascota/<pieza>/guion.json`.
Las rutas son relativas a esa carpeta.

```json
{
  "titulo": "La Chola saluda",
  "idioma": "it",
  "formato": "16:9",
  "duracion": 10,
  "marca": "../../../brand/marca.json",
  "mascota": { "script": "../../../brand/mascota/la-chola.global.js", "boca": "formas", "reposo": "logo", "disco": true },
  "voz": {
    "id": "4632xAJ5i6b4rvu0blu7",
    "nombre": "Gabriela (provisional)",
    "modelo": "eleven_v3",
    "pronuncia": { "GiBravo": "Yibravo" }
  },
  "escenas": [
    { "id": "hola", "inicio": 0.6, "texto": "[excited] ¡Hola! Sono La Chola..." }
  ],
  "musica": "audio/musica.mp3",
  "volumenMusica": 0.55,
  "vertical": { "etiqueta": "La Chola", "partes": [{ "a": 0, "titulo": "Ciao!", "fuoco": [[0, 1300, 0]] }] }
}
```

| Campo | Qué es |
|---|---|
| `formato` | `16:9` (1920×1080) o `9:16` (1080×1920). Para tener los dos: film 16:9 + `vertical.mjs` |
| `duracion` | Segundos del film. Que la última voz acabe ≥ 1,5 s antes (cierre con logo) |
| `marca` | El `marca.json` del cliente (mismo esquema que motion-marca: `video.deep/punch/text/ink/paper/font`, `logos`, `motivo`) |
| `mascota.disco` | `true`: la mascota pequeña va sobre un disco de color papel con aro de acento |
| `voz.id` | Voz de ElevenLabs. Si el cliente clona la suya, se cambia solo esto |
| `voz.pronuncia` | `{"como se escribe": "como debe sonar"}`. El TTS lee lo de la derecha; los subtítulos muestran lo de la izquierda |
| `escenas[].inicio` | Segundo del film en que entra esa voz. Se ajusta después de `voz.mjs`, con las duraciones que imprime |
| `escenas[].texto` | Lo que dice. Indicaciones de emoción entre corchetes para `eleven_v3`: `[excited]`, `[warmly]`, `[thoughtful]`, `[laughs]` |
| `vertical.partes[].fuoco` | `[segundo, x del centro en el film 16:9, duración del movimiento]`: qué parte de la escena se ve en el móvil |
| `vertical.ocultar` | Selectores de las escenas que sobran en vertical (títulos que el vertical ya pone arriba) |

## Escribir el guion

- Frases cortas, una idea cada una. 2,3–2,6 palabras por segundo en italiano o español.
- La mascota habla en primera persona y a quien mira («te enseño», «mira»).
- La voz no lee lo que sale escrito: lo complementa.
- Nada de cifras inventadas (precios, fechas, plazas): salen del cliente o no salen.
- Nombres de marca raros: añádelos a `pronuncia` y compruébalos con `escucha.mjs`.
