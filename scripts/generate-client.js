#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🚀 Generating API client...');

try {
    // Get the root directory (assuming script is in scripts/ folder)
    const rootDir = path.dirname(__dirname);
    const backendDir = path.join(rootDir, 'backend');
    const frontendDir = path.join(rootDir, 'frontend');
    const openApiPath = path.join(rootDir, 'openapi.json');
    const frontendOpenApiPath = path.join(frontendDir, 'openapi.json');
    
    // Change to backend directory and generate OpenAPI spec
    console.log('📋 Generating OpenAPI specification...');
    process.chdir(backendDir);
    
    const openApiJson = execSync('python -c "import app.main; import json; print(json.dumps(app.main.app.openapi()))"', { 
        encoding: 'utf8' 
    });
    
    // Write OpenAPI spec to file
    fs.writeFileSync(openApiPath, openApiJson, 'utf8');
    
    // Move to frontend directory
    fs.renameSync(openApiPath, frontendOpenApiPath);
    
    // Change to frontend directory
    console.log('🔧 Generating TypeScript client...');
    process.chdir(frontendDir);
    
    // Generate client
    execSync('npm run generate-client', { stdio: 'inherit' });
    
    // Format generated code
    console.log('✨ Formatting generated code...');
    execSync('npx biome format --write ./src/client', { stdio: 'inherit' });
    
    console.log('✅ Client generation completed successfully!');
    
} catch (error) {
    console.error('❌ Error during client generation:', error.message);
    process.exit(1);
} finally {
    // Return to root directory
    process.chdir(path.dirname(__dirname));
}
