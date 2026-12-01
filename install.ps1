$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Write-Host 'PorchNode development installer (fresh isolated installation)'
if (-not [Environment]::Is64BitOperatingSystem) { throw 'Full BBS requires Node 24; x86 remote agent installer is pending.' }
$root = Read-Host 'Installation directory [C:\PorchNodePreview]'
if (-not $root) { $root = 'C:\PorchNodePreview' }
$root = [IO.Path]::GetFullPath($root)
if (Test-Path $root) { throw 'Choose a new directory' }
$archive = (Resolve-Path (Read-Host 'Approved application archive (local path)')).Path
$hash = Read-Host 'Approved SHA256 checksum'
if ($hash -notmatch '^[a-fA-F0-9]{64}$' -or (Get-FileHash $archive -Algorithm SHA256).Hash -ne $hash) { throw 'Archive checksum mismatch' }
$version = 'v24.22.1'
$file = "node-$version-win-x64.zip"
$temp = Join-Path $env:TEMP ([Guid]::NewGuid().ToString())
New-Item -ItemType Directory $temp | Out-Null
try {
    $base = "https://nodejs.org/dist/$version"
    Invoke-WebRequest -UseBasicParsing "$base/$file" -OutFile "$temp\$file"
    Invoke-WebRequest -UseBasicParsing "$base/SHASUMS256.txt" -OutFile "$temp\SHASUMS256.txt"
    $entry = Get-Content "$temp\SHASUMS256.txt" | Where-Object { $_.Trim().EndsWith(" $file") }
    if (-not $entry -or (Get-FileHash "$temp\$file" -Algorithm SHA256).Hash -ne ($entry -split '\s+')[0]) { throw 'Runtime checksum mismatch' }
    foreach ($dir in @('app','runtime','config','data')) { New-Item -ItemType Directory -Force (Join-Path $root $dir) | Out-Null }
    Expand-Archive "$temp\$file" "$root\runtime"
    tar.exe -xzf $archive -C "$root\app"
    if ($LASTEXITCODE) { throw 'Application extraction failed' }
    @{dataDir="$root\data";features=@{web=$true;telnet=$true;scheduler=$true};web=@{host='127.0.0.1';httpPort=8081};telnet=@{host='127.0.0.1';port=2324}} | ConvertTo-Json -Depth 5 | Set-Content "$root\config\porchnode.json" -Encoding Ascii
    @'
@echo off
cd /d "%~dp0"
set "PORCHNODE_CONFIG=%~dp0config\porchnode.json"
"%~dp0runtime\node-v24.22.1-win-x64\node.exe" --experimental-transform-types "%~dp0app\apps\porchnode\src\main.ts"
'@ | Set-Content "$root\start.cmd" -Encoding Ascii
    Write-Host "Installed. Start with $root\start.cmd"
} finally { Remove-Item $temp -Recurse -Force }
