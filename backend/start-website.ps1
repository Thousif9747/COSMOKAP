param([int]$Port = 4040)

$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
  $env:PORT = [string]$Port
  $env:HOST = '127.0.0.1'
  $env:FRONTEND_DIST = (Resolve-Path '../frontend/dist').Path
  node src/index.js
  exit $LASTEXITCODE
} finally {
  Pop-Location
}
