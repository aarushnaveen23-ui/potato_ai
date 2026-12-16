# Build a complete Windows desktop application: Electron UI + packaged Python brain/API + llama.cpp.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$env:PYTHONPATH = (Join-Path $root 'backend') + ';' + $root

function Step([string]$message) {
    Write-Host "`n=====================================================" -ForegroundColor DarkGray
    Write-Host " $message" -ForegroundColor Cyan
    Write-Host "=====================================================" -ForegroundColor DarkGray
}
function Assert-LastExit([string]$name) {
    if ($LASTEXITCODE -ne 0) { throw "$name failed with exit code $LASTEXITCODE." }
}
function Invoke-Native([string]$file, [string[]]$nativeArgs, [string]$name) {
    & $file @nativeArgs
    Assert-LastExit $name
}

try {
    Step '1/7 - Install and verify app dependencies'
    & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $root 'scripts\install_dependencies.ps1')
    Assert-LastExit 'Dependency installer'

    $python = Join-Path $root '.venv\Scripts\python.exe'
    if (-not (Test-Path $python)) { throw 'Project Python environment was not created.' }
    $npmCommand = Get-Command npm.cmd -ErrorAction SilentlyContinue
    if (-not $npmCommand) { throw 'npm.cmd is missing. Install Node.js 20 or newer.' }
    $npm = $npmCommand.Source

    Step '2/7 - Install PyInstaller'
    Invoke-Native $python @('-m','pip','install','--upgrade','pyinstaller') 'PyInstaller installation'
    Invoke-Native $python @('-c','import fastapi, uvicorn, brain.reasoning.engine, potato_ai.main; print("Python backend and brain imports OK")') 'Python application import check'

    Step '3/7 - Build the bundled Python backend'
    $dist = Join-Path $root 'desktop\dist-backend'
    $work = Join-Path $root 'desktop\build-work'
    if (Test-Path $dist) { Remove-Item $dist -Recurse -Force }
    if (Test-Path $work) { Remove-Item $work -Recurse -Force }
    New-Item -ItemType Directory -Force $dist, $work | Out-Null

    $entry = Join-Path $root 'desktop\backend_entry.py'
    $pyArgs = @(
        '-m','PyInstaller','--noconfirm','--clean','--onedir','--console',
        '--name','PotatoAI-backend',
        '--paths',(Join-Path $root 'backend'),
        '--paths',$root,
        '--distpath',$dist,
        '--workpath',(Join-Path $work 'work'),
        '--specpath',$work,
        '--collect-submodules','potato_ai',
        '--collect-submodules','brain',
        '--collect-submodules','uvicorn',
        '--collect-all','fastapi',
        '--collect-all','starlette',
        '--collect-all','pydantic',
        '--collect-all','multipart',
        '--collect-all','httpx',
        '--collect-all','psutil',
        '--collect-all','pypdf',
        '--collect-all','docx',
        '--collect-all','trafilatura',
        '--collect-all','ddgs',
        '--collect-all','anyio',
        '--collect-all','opentelemetry',
        '--hidden-import','uvicorn.logging',
        '--hidden-import','uvicorn.loops.auto',
        '--hidden-import','uvicorn.protocols.http.auto',
        '--hidden-import','uvicorn.lifespan.on',
        '--hidden-import','uvicorn.lifespan.off',
        $entry
    )
    Invoke-Native $python $pyArgs 'PyInstaller backend packaging'
    $backendExe = Join-Path $dist 'PotatoAI-backend\PotatoAI-backend.exe'
    if (-not (Test-Path $backendExe)) { throw "PyInstaller did not create $backendExe" }

    Step '4/7 - Verify runtime and frontend payload'
    if (-not (Test-Path 'frontend\dist\index.html')) { throw 'frontend/dist/index.html is missing.' }
    $llama = Get-ChildItem 'runtime\llama.cpp' -Filter 'llama-server.exe' -File -Recurse | Select-Object -First 1
    if (-not $llama) { throw 'runtime/llama.cpp/llama-server.exe is missing.' }
    if (-not (Test-Path 'config\models.json')) { throw 'config/models.json is missing.' }
    if (-not (Test-Path 'brain\reasoning\engine.py')) { throw 'The source brain folder is incomplete.' }
    if (-not (Test-Path 'brain\training\runs\potato-ai-adapter-0.2\MODEL_CARD.md')) { throw 'Adapter 0.2 training record is missing.' }

    Step '5/7 - Install Electron desktop packaging tools'
    Push-Location (Join-Path $root 'desktop')
    try {
        Invoke-Native $npm @('install','--no-audit','--no-fund') 'Electron and electron-builder installation'
        if (-not (Test-Path 'node_modules\electron\dist\electron.exe')) {
            throw 'Electron executable is missing after npm install.'
        }
    } finally { Pop-Location }

    Step '6/7 - Build installer and portable desktop EXE'
    Push-Location (Join-Path $root 'desktop')
    try {
        Invoke-Native $npm @('run','dist:win') 'Electron Windows packaging'
    } finally { Pop-Location }

    Step '7/7 - Verify release files'
    $release = Join-Path $root 'desktop\release'
    $artifacts = @(Get-ChildItem $release -Filter '*.exe' -File -ErrorAction SilentlyContinue)
    $installer = $artifacts | Where-Object { $_.Name -like 'Potato-AI-1.0.0-x64.exe' } | Select-Object -First 1
    $portable = $artifacts | Where-Object { $_.Name -like 'Potato-AI-Portable-1.0.0-x64.exe' } | Select-Object -First 1
    if (-not $installer -or -not $portable) {
        throw 'Both Windows artifacts were expected: Potato-AI-1.0.0-x64.exe and Potato-AI-Portable-1.0.0-x64.exe.'
    }
    foreach ($artifact in $artifacts) {
        Write-Host ("CREATED: {0}  ({1:N1} MB)" -f $artifact.FullName, ($artifact.Length / 1MB)) -ForegroundColor Green
    }
    Write-Host "`nThe installer includes the original Potato AI backend, brain source, interface and llama.cpp runtime." -ForegroundColor Green
    Write-Host 'Download Qwen3.5 4B later in Settings > Models (~3.01 GB). Adapter 0.2 weights are not included in this source package.' -ForegroundColor Yellow
    exit 0
}
catch {
    Write-Host "`nBUILD ERROR: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
