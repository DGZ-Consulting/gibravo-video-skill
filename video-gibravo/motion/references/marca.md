# marca.json para motion-marca

Es el mismo `marca.json` del estudio (`producir-video/templates/marca.json`), con cuatro
claves opcionales más. Las rutas son relativas a la carpeta del archivo.

```json
{
  "cliente": "GiBravo Travel",
  "video": {
    "deep": "#004BA5",
    "punch": "#FF7D08",
    "text": "#FFFFFF",
    "wash": "#0A1F44",
    "ink": "#0A1F44",
    "paper": "#FFFFFF",
    "font": "fuentes/Figtree-Variable.woff2",
    "font_weight": "300 900",
    "display_font": "fuentes/Figtree-Variable.woff2",
    "display_upper": true
  },
  "logos": { "claro": "logos/logo-color.svg", "oscuro": "logos/logo-blanco.svg", "isotipo": "logos/isotipo.svg" },
  "motivo": "motivo/motivo-blu.svg",
  "mascota": { "nombre": "Pinino", "script": "pinino/pinino.global.js" },
  "cta": { "web": "gibravo.it", "whatsapp": "", "url_whatsapp": "" }
}
```

| Clave | Uso en las piezas | Obligatoria |
|---|---|---|
| `video.deep` | Fondo principal | sí |
| `video.punch` | Acento: resaltado del titular, píldoras, plazas libres, tachado | sí |
| `video.text` | Texto sobre el fondo (por defecto blanco) | no |
| `video.ink` / `video.wash` | Texto oscuro: sobre el acento y sobre el papel. Se elige el que mejor contrasta | no |
| `video.paper` | Fondo claro del cierre y del disco de la mascota (por defecto blanco) | no |
| `video.display_font` o `video.font` | Archivo de fuente (.woff2 o .ttf), mejor variable | sí |
| `video.display_upper` | Titulares en mayúsculas (por defecto sí: es el estilo Poster) | no |
| `logos.claro` | Logo para fondo claro: va en el cierre | sí |
| `logos.isotipo` | Ocupa el sitio de la mascota si no hay mascota | no |
| `motivo` | SVG repetible de fondo, ya en los colores del fondo | no |
| `mascota.script` | Script clásico con `window.Mascota` (contrato en `reglas.md`) | no |

`logos.claro` es el logo que se pone **sobre fondo claro** (normalmente el de color) y
`logos.oscuro` el que va **sobre fondo oscuro** (normalmente el blanco): así lo usan los
`marca.json` existentes del estudio.

Si el fondo de la marca es claro, las piezas funcionan igual: `leerMarca` calcula las tintas
por contraste. Revisa los avisos que imprime `crear.mjs`.
