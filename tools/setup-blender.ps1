$ErrorActionPreference = 'Stop'
$root = Join-Path $PSScriptRoot '../.tools'
$name = 'blender-4.5.10-windows-x64'
$exe = Join-Path $root "$name/blender.exe"
if (Test-Path -LiteralPath $exe) { & $exe --version; exit $LASTEXITCODE }
New-Item -ItemType Directory -Force -Path $root | Out-Null
$archive = Join-Path $root "$name.zip"
curl.exe --fail --location --retry 2 --silent --show-error --output $archive "https://download.blender.org/release/Blender4.5/$name.zip"
if ($LASTEXITCODE -ne 0) { throw 'Blender download failed' }
# https://download.blender.org/release/Blender4.5/blender-4.5.10.sha256
if ((Get-FileHash $archive -Algorithm SHA256).Hash -ne 'ef6d846b8015f47ade6df3f9322ce17419080a5d922fa562b6c966064fe30dce') { throw 'SHA256 mismatch' }
tar.exe -xf $archive -C $root
if ($LASTEXITCODE -ne 0) { throw 'Extraction failed' }
& $exe --version
exit $LASTEXITCODE
