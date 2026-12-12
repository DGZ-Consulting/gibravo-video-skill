# GiBravo Travel · skill de vídeo para Claude

Una skill para que **Claude** (app de escritorio, pestaña **Code**) haga los vídeos de **GiBravo Travel** con su
marca:

- **reels y flyers animados** de oferta, últimas plazas y salida confirmada, en 9:16, 4:5 y 1:1, más el flyer
  JPG del mismo diseño;
- **vídeos donde habla Pinino**, la mascota de GiBravo, con su voz y la boca sincronizada.

Todo se renderiza en el ordenador con [HyperFrames](https://hyperframes.heygen.com) y FFmpeg. Los precios, las
fechas y las plazas los da siempre una persona: Claude no se los inventa. Nada se publica solo.

<p align="center"><img src="docs/ejemplo.jpg" width="640" alt="Fotogramas de un reel de prueba"></p>

## Qué necesitas

- Windows 10 u 11, con unos 2 GB libres.
- La app de Claude con una cuenta Pro o Max.
- Para que hable Pinino: la clave de ElevenLabs que da DGZ Consulting.

## Instalar (lo hace DGZ Consulting)

El instalador pone Git, Node.js y FFmpeg si faltan, descarga HyperFrames y su Chrome, enlaza la skill en Claude
(`%USERPROFILE%\.claude\skills\video-gibravo`) y termina con un vídeo de prueba. Si ya está todo, solo actualiza.

```powershell
winget install --id Git.Git -e
```

```powershell
git clone https://github.com/DGZ-Consulting/gibravo-video-skill.git C:\GiBravo-Video\skill
```

```powershell
powershell -ExecutionPolicy Bypass -File C:\GiBravo-Video\skill\instalar.ps1
```

La clave de ElevenLabs va en `C:\GiBravo-Video\.env` (`ELEVENLABS_API_KEY=...`), fuera del repo. Después,
**cierra y vuelve a abrir la app de Claude**. La guía paso a paso para instalarlo con Claude está en
`ONBOARDING.md`.

## Usar

1. En la app de Claude, pestaña **Code**, abre la carpeta `C:\GiBravo-Video\video`.
2. Pide el vídeo, en italiano o en español:
   > Fammi un reel dell'offerta di Livigno di domenica 13 dicembre: 49 € adulti, 45 € bambini.
   >
   > Ultimi posti per Lucerna del 6 dicembre: restano liberi i posti 3, 42 e dal 45 al 53. 65 € adulti.
   >
   > Fai un video di 15 secondi in cui Pinino presenta la gita a Livigno.
3. Claude pregunta lo que falte, te enseña los datos y el plan, y espera tu «sì». Al final deja los MP4 en la
   carpeta `entrega` del vídeo.
4. Para cambiar algo, díselo («il titolo più corto», «anche in 1:1», «Pinino più allegro»).

## Actualizar

```powershell
git -C C:\GiBravo-Video\skill pull
```

O vuelve a ejecutar `instalar.ps1`.

## Qué hay dentro

```
instalar.ps1                       instalador para Windows
ONBOARDING.md                      el texto para instalarlo con Claude
video-gibravo/SKILL.md             instrucciones para Claude: qué pieza, reglas, revisión, entrega
video-gibravo/marca/               marca.json, logos, fuente Figtree, motivos, iconos y Pinino
video-gibravo/motion/              reels con plantilla: GUIA.md, plantillas, scripts y reglas de diseño
video-gibravo/mascota/             Pinino habla: GUIA.md, plantilla del film, scripts de voz, boca y vertical
herramientas/probar.mjs            vídeo de prueba (motion y Pinino)
herramientas/sincronizar.mjs       (DGZ) copia marca y scripts desde sus originales
CLAUDE.md                          reglas para quien mantiene la skill
```

## Uso y derechos

- **Marca de GiBravo Travel** (nombre, logos, Pinino, colores, motivos e iconos de `video-gibravo/marca/`): es
  de GiBravo Travel. Solo se usa para piezas de GiBravo hechas con DGZ Consulting, y no se puede reutilizar para
  nada más.
- **Fuente Figtree:** SIL Open Font License 1.1 (`video-gibravo/marca/fuentes/figtree-OFL.txt`).
- **Efectos de sonido** de `video-gibravo/mascota/plantilla/assets/audio/`: de [Pixabay](https://pixabay.com/sound-effects/),
  con la Pixabay Content License.
- **HyperFrames** y sus skills son de HeyGen (Apache-2.0). No vienen en este repo: los instala `instalar.ps1`.
- Skill, plantillas y scripts: © DGZ Consulting.

Hecho por [DGZ Consulting](https://dgzconsulting.com).
