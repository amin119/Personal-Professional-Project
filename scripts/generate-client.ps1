# PowerShell script equivalent of generate-client.sh

$ErrorActionPreference = "Stop"

Write-Host "Generating API client..." -ForegroundColor Green

try {
    # Change to backend directory
    Set-Location "backend"
    # Generate OpenAPI JSON
    Write-Host "Generating OpenAPI specification..." -ForegroundColor Yellow
    $spec = python -c "import app.main; import json; spec = app.main.app.openapi(); print(json.dumps(spec, indent=2))"
    $spec | Out-File -FilePath "..\frontend\openapi.json" -Encoding utf8
    
    # Go back to root
    Set-Location ".."
    
    # Change to frontend directory
    Set-Location "frontend"
    
    # Generate client
    Write-Host "Generating TypeScript client..." -ForegroundColor Yellow
    npm run generate-client
    
    # Format generated code
    Write-Host "Formatting generated code..." -ForegroundColor Yellow
    npx biome format --write .\src\client
    
    Write-Host "Client generation completed successfully!" -ForegroundColor Green
}
catch {
    Write-Error "Error during client generation: $_"
    exit 1
}
finally {
    # Return to root directory
    Set-Location ".."
}
