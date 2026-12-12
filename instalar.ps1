<#
  GiBravo Travel · instala la skill de vídeo en Windows (10 u 11).

  Uso, en PowerShell:
    powershell -ExecutionPolicy Bypass -File C:\GiBravo-Video\skill\instalar.ps1

  Se puede repetir: solo instala lo que falta y actualiza la skill.
  Instala con winget Git, Node.js LTS y FFmpeg (acepta sus acuerdos de licencia), descarga HyperFrames y su
  Chrome, enlaza la skill en Claude y, al final, hace un vídeo de prueba.
  La clave de ElevenLabs no la pone este script: la escribe DGZ Consulting en C:\GiBravo-Video\.env.
#>
param(
  [string]$Carpeta = "C:\GiBravo-Video",
  [string]$Repo = "https://github.com/DGZ-Consulting/gibravo-video-skill.git",
  [string]$Skills = (Join-Path $env:USERPROFILE ".claude\skills"),
  [switch]$SinPrueba,
  [switch]$SinSkillsHyperFrames
)
$ErrorActionPreference = "Stop"

function Write-Paso([string]$t) { Write-Host ""; Write-Host "== $t" -ForegroundColor Cyan }
function Write-Bien([string]$t) { Write-Host "ok: $t" -ForegroundColor Green }
function Write-Ojo([string]$t) { Write-Host "Aviso: $t" -ForegroundColor Yellow }
function Update-RutaSistema {
  $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
}
function Test-Comando([string]$c) { return [bool](Get-Command $c -ErrorAction SilentlyContinue) }
function Install-SiFalta([string]$comando, [string]$id, [string]$nombre) {
  if (Test-Comando $comando) { Write-Bien "$nombre ya está"; return }
  Write-Host "Instalando $nombre ($id)..."
  winget install --id $id -e --silent --accept-source-agreements --accept-package-agreements
  Update-RutaSistema
  if (-not (Test-Comando $comando)) { throw "No se pudo instalar $nombre. Cierra PowerShell, ábrelo otra vez y repite." }
  Write-Bien "$nombre instalado"
}

Write-Paso "1/6 winget"
if (-not (Test-Comando "winget")) {
  throw "Falta winget. Instala 'Instalador de aplicación' (App Installer) desde Microsoft Store y repite."
}
Write-Bien "winget"

Write-Paso "2/6 Git, Node.js y FFmpeg"
Install-SiFalta "git" "Git.Git" "Git"
Install-SiFalta "node" "OpenJS.NodeJS.LTS" "Node.js"
$nodeMayor = [int](node -p "process.versions.node.split('.')[0]")
if ($nodeMayor -lt 22) {
  Write-Host "Node.js $nodeMayor es antiguo: actualizando..."
  winget upgrade --id OpenJS.NodeJS.LTS -e --silent --accept-source-agreements --accept-package-agreements
  Update-RutaSistema
}
Install-SiFalta "ffmpeg" "Gyan.FFmpeg" "FFmpeg"
Write-Bien ("node " + (node -v) + " · " + ((ffmpeg -version | Select-Object -First 1) -replace ' Copyright.*', ''))

Write-Paso "3/6 Skill de vídeo de GiBravo"
$Dir = Join-Path $Carpeta "skill"
New-Item -ItemType Directory -Force $Carpeta | Out-Null
if (Test-Path (Join-Path $Dir ".git")) {
  git -C $Dir pull --ff-only
  if ($LASTEXITCODE -ne 0) { throw "git pull falló en $Dir. ¿Alguien cambió archivos ahí? Avisa a DGZ Consulting." }
} elseif (Test-Path $Dir) {
  throw "Ya existe $Dir y no es una copia del repo. Muévela y repite."
} else {
  git clone $Repo $Dir
  if ($LASTEXITCODE -ne 0) { throw "git clone falló ($Repo)." }
}
Write-Bien "skill en $Dir"

Write-Paso "4/6 Enlace para Claude"
New-Item -ItemType Directory -Force $Skills | Out-Null
$Destino = Join-Path $Skills "video-gibravo"
$Origen = Join-Path $Dir "video-gibravo"
if (Test-Path $Destino) {
  $item = Get-Item $Destino -Force
  if ($item.LinkType -eq "Junction" -or $item.LinkType -eq "SymbolicLink") {
    cmd /c rmdir "$Destino" | Out-Null   # quita solo el enlace, no lo que hay dentro
  } else {
    throw "Ya existe $Destino y no es un enlace de esta skill. Muévelo y repite."
  }
}
New-Item -ItemType Junction -Path $Destino -Target $Origen | Out-Null
Write-Bien "$Destino -> $Origen"

Write-Paso "5/6 HyperFrames (motor de vídeo) y su Chrome"
Push-Location $env:TEMP
try {
  npx --yes hyperframes@0.10.15 browser ensure
  npx --yes hyperframes@0.8.185 --version | Out-Null
  if (-not $SinSkillsHyperFrames) { npx --yes hyperframes@0.10.15 skills update }
} finally { Pop-Location }
if (-not (Test-Path (Join-Path $Skills "media-use\audio\assets\sfx"))) {
  Write-Ojo "no encuentro la skill media-use de HyperFrames en $Skills : los reels saldrán sin efectos de sonido."
}
Write-Bien "HyperFrames"

Write-Paso "6/6 Carpetas y clave"
New-Item -ItemType Directory -Force (Join-Path $Carpeta "video") | Out-Null
$EnvF = Join-Path $Carpeta ".env"
$hayClave = (Test-Path $EnvF) -and (Select-String -Path $EnvF -Pattern '^ELEVENLABS_API_KEY=\s*"?[^"\s]' -Quiet)
if ($hayClave) {
  Write-Bien "clave de ElevenLabs en $EnvF (no se muestra)"
} else {
  Write-Ojo "falta la clave de ElevenLabs (para que hable Pinino). La escribe DGZ Consulting: notepad $EnvF"
}

if (-not $SinPrueba) {
  Write-Paso "Prueba"
  node (Join-Path $Dir "herramientas\probar.mjs") --carpeta $Carpeta
  if ($LASTEXITCODE -ne 0) { throw "La prueba falló: mira los mensajes de arriba." }
}

Write-Host ""
Write-Host "Listo. Cierra y vuelve a abrir la app de Claude para que vea la skill." -ForegroundColor Green
Write-Host "Después, en la pestaña Code, abre la carpeta $Carpeta\video y pide, por ejemplo:"
Write-Host "  «Fammi un reel dell'offerta di Livigno di domenica 13 dicembre.»"
