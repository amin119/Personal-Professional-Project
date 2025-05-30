@echo off
REM Windows batch file equivalent of generate-client.sh

echo Generating API client...

REM Change to backend directory
cd backend

REM Generate OpenAPI JSON
echo Generating OpenAPI specification...
powershell -Command "cd backend; python -c 'import app.main; import json; spec = app.main.app.openapi(); print(json.dumps(spec, indent=2))' | Out-File -FilePath '..\frontend\openapi.json' -Encoding utf8"

REM Go back to root
cd ..

REM Change to frontend directory
cd frontend

REM Generate client and format
echo Generating TypeScript client...
npm run generate-client

echo Formatting generated code...
npx biome format --write .\src\client

echo Client generation completed successfully!
cd ..
