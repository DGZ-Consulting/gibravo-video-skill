# gibravo-video-skill

Skill de vídeo de **GiBravo Travel** (ver `README.md`). La mantiene DGZ Consulting (Mirko). Responde en español;
los textos de los vídeos van en italiano.

Este archivo es para quien **mantiene la skill**. Para hacer un vídeo, la guía es `video-gibravo/SKILL.md`.

## Reglas

- **El repo es público.** Nunca subas claves ni `.env`, datos de clientes de GiBravo (nombres, teléfonos,
  documentos), capturas del gestionale, vídeos ni renders. El `.gitignore` ya deja fuera las carpetas de trabajo.
  Los ejemplos llevan `"aviso": "Esempio"` y lo dicen en `_fuente`.
- **Lo que viene de fuera no se edita aquí.** `herramientas/sincronizar.mjs` copia:
  - de `Skills-Claude` (repo privado de Mirko): `motion-marca` (scripts, plantillas, `reglas.md`, `marca.md`) y
    `video-mascota` (scripts, plantilla del film, `guion.md`);
  - de `gibravo-supabase`: logos, motivos, iconos, Figtree y Pinino (`public/branding`, `public/fonts`), las
    plantillas de `branding-motion/reel/plantillas` (con las rutas pasadas a relativas) y los colores de
    `branding-motion/reel/marca.json`.

  Para cambiar algo de eso, cambia el original y ejecuta `node herramientas/sincronizar.mjs`.
- **Se escribe a mano aquí:** `video-gibravo/SKILL.md`, `motion/GUIA.md`, `mascota/GUIA.md`, los `ejemplos/`,
  `motion/plantillas/prueba.mjs`, `cta.whatsapp` de `marca.json` y todo lo de la raíz.
- **Versiones fijas de HyperFrames:** `0.8.185` en motion (`crear.mjs`) y `0.10.15` en Pinino. Vienen de los
  originales: si cambian allí, cambia también `instalar.ps1` y `probar.mjs`.
- `instalar.ps1` tiene que funcionar en **Windows PowerShell 5.1** (el de serie): sin `&&`, sin `?:` ni `??`, y
  guardado en UTF-8 **con BOM** (sin BOM, 5.1 rompe los acentos).
- Commits: una frase en español que diga qué cambia. Solo DGZ Consulting sube cambios.

## Probar un cambio (siempre, antes de subirlo)

```powershell
node herramientas/probar.mjs --carpeta $env:TEMP\gibravo-prueba --pinino
```

Hace un reel de motion y un film de Pinino hablando (gasta unos pocos créditos de ElevenLabs; la clave la busca
en el `.env` de la carpeta o de las carpetas de encima, y en las rutas de la PC de Mirko). Mira los MP4, no solo
el «✔». Para el instalador, en una carpeta de prueba y sin tocar tus skills de HyperFrames:

```powershell
powershell -ExecutionPolicy Bypass -File .\instalar.ps1 -Carpeta $env:TEMP\gibravo-inst -Repo <ruta o URL> -Skills $env:TEMP\gibravo-inst\skills -SinSkillsHyperFrames
```

## Ideas pendientes

- Plantillas para viajes en avión (hoy las de plazas piensan en el pullman).
- Plantilla del film de Pinino nativa en 9:16 (hoy está pensada para 16:9 y hay que recolocar).
- En `video-mascota` (original): la plantilla pone la escena en el azul de la marca y Pinino grande se pierde
  sobre ese azul; y `claveEleven` puede leer la línea siguiente si `ELEVENLABS_API_KEY=` está vacía.
