# Instalar la skill en el ordenador de GiBravo, con Claude

Para DGZ Consulting. Abre la app de Claude en el ordenador de la persona, pestaña **Code** (cualquier carpeta) y
pega el texto de abajo. Tú escribes la clave de ElevenLabs; Claude no la ve.

```
Quiero instalar la skill de vídeo de GiBravo Travel en este Windows. El repo es público:
https://github.com/DGZ-Consulting/gibravo-video-skill

1. Comprueba si están git y winget. Si falta winget, para y dime que instale «Instalador de aplicación» desde
   Microsoft Store. Si falta git, instálalo con: winget install --id Git.Git -e --accept-source-agreements --accept-package-agreements
2. Si no existe C:\GiBravo-Video\skill, clona ahí el repo. Si existe, haz git pull dentro.
3. Lee README.md y video-gibravo/SKILL.md del repo antes de seguir.
4. Dime qué va a instalar instalar.ps1 (Git, Node.js y FFmpeg con winget aceptando sus acuerdos, HyperFrames con
   su Chrome y sus skills, el enlace de la skill) y, cuando te dé el OK, ejecútalo sin la prueba:
   powershell -ExecutionPolicy Bypass -File C:\GiBravo-Video\skill\instalar.ps1 -SinPrueba
   Al terminar, dime qué instaló y si algo falló.
5. Dime que abra yo el archivo de la clave con: notepad C:\GiBravo-Video\.env
   y espera a que te diga que la he guardado. No me pidas la clave, no abras ese archivo y no lo muestres. Solo
   comprueba que existe la línea, sin enseñarla:
   Select-String -Path C:\GiBravo-Video\.env -Pattern '^ELEVENLABS_API_KEY=\S' -Quiet
6. Haz la prueba: node C:\GiBravo-Video\skill\herramientas\probar.mjs
   Dime el resultado de cada parte y abre la carpeta C:\GiBravo-Video\prueba para que vea los vídeos.
7. Al final, dime que cierre y vuelva a abrir la app de Claude, y explica en tres líneas, en italiano, cómo pedir
   un vídeo de GiBravo.

Reglas: no publiques nada en redes, no subas nada a GitHub y no muestres nunca la clave ni el contenido de .env.
```

## Primer vídeo

Después de reiniciar la app, en la pestaña **Code**, abre la carpeta `C:\GiBravo-Video\video` y pide, por ejemplo:

```
Fammi un reel dell'offerta di Livigno di domenica 13 dicembre: 49 € adulti, 45 € bambini, partenza da Milano.
Prima chiedimi quello che manca e mostrami il piano.
```

## La clave de Marco

Una clave de ElevenLabs **solo para este ordenador**, creada en la cuenta de DGZ (la misma voz de Pinino):

- permisos: solo texto a voz y voz a texto (más Eleven Music si va a usar música);
- con tope de créditos al mes;
- con un nombre que diga de quién es («GiBravo Marco»), para poder anularla sin tocar las demás.

En `C:\GiBravo-Video\.env`, una sola línea: `ELEVENLABS_API_KEY=...`
