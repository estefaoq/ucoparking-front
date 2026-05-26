# Arranca el frontend Vite en el puerto 5173.
# Uso: .\run-dev.ps1

$port = 5173
$listener = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1

if ($listener) {
    Write-Host ""
    Write-Host "Frontend YA esta corriendo en http://localhost:$port" -ForegroundColor Green
    Write-Host "No ejecutes npm run dev otra vez: eso causa el error de puerto ocupado."
    Write-Host "Para reiniciarlo: .\stop-dev.ps1  y luego  .\run-dev.ps1"
    Write-Host ""
    exit 0
}

npm run dev @args