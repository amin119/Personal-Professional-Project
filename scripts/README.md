# API Client Generation Scripts

This directory contains multiple scripts for generating TypeScript API client from the backend OpenAPI specification. Choose the one that works best for your platform and preferences.

## Available Scripts

### 1. **Node.js Script (Recommended - Cross-platform)** 
- **File**: `generate-client-node.js`
- **Platform**: Windows, macOS, Linux
- **Requirements**: Node.js
- **Usage**: 
  ```bash
  node scripts/generate-client-node.js
  ```
- **Features**: 
  - ✅ Cross-platform compatibility
  - ✅ Detailed progress output
  - ✅ Error handling and troubleshooting tips
  - ✅ UTF-8 encoding support
  - ✅ Timeout protection

### 2. **PowerShell Script (Windows)**
- **File**: `generate-client.ps1`
- **Platform**: Windows
- **Requirements**: PowerShell
- **Usage**: 
  ```powershell
  .\scripts\generate-client.ps1
  ```
  or
  ```powershell
  powershell -ExecutionPolicy Bypass -File scripts\generate-client.ps1
  ```

### 3. **Batch File (Windows)**
- **File**: `generate-client.bat`
- **Platform**: Windows
- **Requirements**: Command Prompt
- **Usage**: 
  ```cmd
  scripts\generate-client.bat
  ```

### 4. **Command File (Windows)**
- **File**: `generate-client.cmd`
- **Platform**: Windows
- **Requirements**: Command Prompt
- **Usage**: 
  ```cmd
  cmd /c scripts\generate-client.cmd
  ```
- **Features**: 
  - ✅ User-friendly interface
  - ✅ Error checking
  - ✅ Press-any-key to exit

### 5. **Shell Script (macOS/Linux)**
- **File**: `generate-client.sh`
- **Platform**: macOS, Linux
- **Requirements**: Bash
- **Usage**: 
  ```bash
  ./scripts/generate-client.sh
  ```
  or
  ```bash
  chmod +x scripts/generate-client.sh && ./scripts/generate-client.sh
  ```

## What These Scripts Do

1. **Generate OpenAPI Specification**: Extracts the API schema from the backend FastAPI application
2. **Create TypeScript Client**: Uses `openapi-ts` to generate TypeScript interfaces and service functions
3. **Format Code**: Uses Biome to format the generated code according to project standards

## Prerequisites

- **Python**: Required for backend OpenAPI generation
- **Node.js**: Required for TypeScript client generation
- **Backend Dependencies**: The backend app must be able to import successfully

## Troubleshooting

### Common Issues

1. **"Module not found" errors**: 
   - Ensure you're in the project root directory
   - Make sure backend dependencies are installed (`uv install` or `pip install`)

2. **"Python not found"**:
   - Ensure Python is installed and in your PATH
   - Try using `python3` instead of `python`

3. **"npm command not found"**:
   - Ensure Node.js and npm are installed
   - Run `npm install` in the frontend directory

4. **PowerShell execution policy errors**:
   - Run: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`
   - Or use: `powershell -ExecutionPolicy Bypass -File scripts\generate-client.ps1`

5. **Encoding issues**:
   - The Node.js script handles UTF-8 encoding properly
   - For other scripts, ensure your terminal supports UTF-8

### Manual Steps

If all scripts fail, you can run the steps manually:

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Generate OpenAPI spec:
   ```bash
   python -c "import app.main; import json; spec = app.main.app.openapi(); print(json.dumps(spec, indent=2))" > ../frontend/openapi.json
   ```

3. Navigate to frontend directory:
   ```bash
   cd ../frontend
   ```

4. Generate TypeScript client:
   ```bash
   npm run generate-client
   ```

5. Format the code:
   ```bash
   npx biome format --write ./src/client
   ```

## Integration with IDE

You can add these scripts to your IDE's task runner:

### VS Code Tasks

Add to `.vscode/tasks.json`:

```json
{
    "version": "2.0.0",
    "tasks": [
        {
            "label": "Generate API Client",
            "type": "shell",
            "command": "node",
            "args": ["scripts/generate-client-node.js"],
            "group": "build",
            "presentation": {
                "echo": true,
                "reveal": "always",
                "focus": false,
                "panel": "shared"
            },
            "problemMatcher": []
        }
    ]
}
```

### Package.json Scripts

Add to your root `package.json`:

```json
{
    "scripts": {
        "generate-client": "node scripts/generate-client-node.js"
    }
}
```

## When to Regenerate

Regenerate the client whenever you:
- Add new API endpoints
- Modify existing endpoint parameters or responses
- Change data models
- Update API documentation

## Files Generated

The scripts will create/update:
- `frontend/openapi.json` - OpenAPI specification
- `frontend/src/client/` - TypeScript client files
  - `types.gen.ts` - Type definitions
  - `sdk.gen.ts` - Service functions
  - `core/` - Core client functionality
