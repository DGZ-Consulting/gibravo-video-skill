# Motion · reels con plantilla (sin voz)

Reglas de diseño (fotograma 0, zonas seguras, movimiento, sonido): `references/reglas.md`. Léelas antes de crear
una plantilla nueva o tocar una escena. Para una pieza normal no hace falta.

## 1. Datos

Pide en una sola tanda lo que necesita la plantilla. Los campos exactos y cuánto texto cabe están en `campos`,
al principio de cada `plantillas/<plantilla>.mjs`.

| Plantilla | Datos que hay que pedir |
|---|---|
| `oferta-precio-cierre-lungo` | destino (titular de 2 líneas, 1–2 palabras cada una), precio, precio anterior si lo hay, nota bajo el precio (p. ej. «adulti · bambini 45 €») y etiqueta (p. ej. la fecha) |
| `ultimas-plazas-bus` | destino y fecha, **plazas del bus** y **números de los asientos libres** (el mapa del bus en Tour Bus del gestionale), precio, nota |
| `ultimas-plazas` | destino, plazas totales (4–40) y plazas libres, precio, nota |
| `salida-confirmada` | destino, hasta 3 detalles (fechas, transporte, hotel…) y precio |

Todas acaban con el cierre: logo, llamada (`cta`, p. ej. «Prenota\nil tuo posto») y botón. En el botón va el
WhatsApp de `<SK>/marca/marca.json` (`cta.whatsapp`): `"ctaBoton": "WhatsApp 351 978 8531"`.

Antes de seguir, enseña el resumen («Livigno · domenica 13 dicembre · 49 € adulti, 45 € bambini · WhatsApp…
¿todo bien?») y espera el «sì». Si un número no lo ha dado la persona, no va.

## 2. pieza.json

En la carpeta del vídeo (`C:\GiBravo-Video\video\<AAAA-MM-tema>\pieza.json`). Rutas con `/`.

```json
{
  "id": "gibravo-livigno-13dic",
  "marca": "C:/GiBravo-Video/skill/video-gibravo/marca/marca.json",
  "plantilla": "oferta-precio-cierre-lungo",
  "formatos": ["9x16", "4x5"],
  "sonido": true,
  "_fuente": "Datos dados por Marco el 12/12/2026 (gestionale).",
  "datos": {
    "etiqueta": "Domenica 13 dicembre",
    "titulo1": "Livigno",
    "titulo2": "senza IVA",
    "precio": "49 €",
    "nota": "adulti · bambini 45 €",
    "cta": "Prenota\nil tuo posto",
    "ctaBoton": "WhatsApp 351 978 8531"
  }
}
```

Más ejemplos (son **ejemplos**, con datos inventados): `ejemplos/piezas.ejemplo.json`. Para
`salida-confirmada`, los iconos de los detalles están en `<SK>/marca/icone/duo/` (`calendario`, `pullman`,
`aereo`, `hotel`, `ristorante`, `guida`, `mappa`, `valigia`…), con la ruta completa:
`"icono": "C:/GiBravo-Video/skill/video-gibravo/marca/icone/duo/pullman.svg"`.

**Lote:** un archivo con un array de piezas hace varios reels de una vez (diez salidas, diez reels).

## 3. Crear

```powershell
node "C:\GiBravo-Video\skill\video-gibravo\motion\scripts\crear.mjs" pieza.json --render --jpg --trabajo trabajo --salida entrega
```

- Hace un proyecto HyperFrames por formato en `trabajo/`, pasa `hyperframes check` y solo renderiza lo que no
  tiene errores. Deja en `entrega/` `<id>-<formato>.mp4` y el flyer `<id>-<formato>.jpg`.
- Sin `--render`, solo prepara los proyectos (rápido, para ver los avisos).
- La primera vez tarda más: descarga HyperFrames y su Chrome.
- Error casi siempre = texto demasiado largo. Acórtalo (1–2 palabras por línea del titular).

Después, revisa como dice `SKILL.md` § 2 y entrega.
