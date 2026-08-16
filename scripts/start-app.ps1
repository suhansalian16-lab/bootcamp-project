$root = Split-Path -Parent $PSScriptRoot
$serverPath = Join-Path $root 'server'
$clientPath = Join-Path $root 'client'
$logsDir = Join-Path $root 'logs'

New-Item -ItemType Directory -Force -Path $logsDir | Out-Null

$serverLog = Join-Path $logsDir 'server.log'
$clientLog = Join-Path $logsDir 'client.log'

$serverCommand = "Set-Location '$serverPath'; npm start > '$serverLog' 2>&1"
$clientCommand = "Set-Location '$clientPath'; npm run dev -- --host 0.0.0.0 > '$clientLog' 2>&1"

Start-Process powershell.exe -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-NoExit', '-Command', $serverCommand) -WorkingDirectory $root -WindowStyle Hidden | Out-Null
Start-Process powershell.exe -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-NoExit', '-Command', $clientCommand) -WorkingDirectory $root -WindowStyle Hidden | Out-Null

Write-Host 'Backend and frontend started in background.'
Write-Host "Server log: $serverLog"
Write-Host "Client log: $clientLog"
