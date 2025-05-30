#!/usr/bin/env node

/**
 * Cross-platform client generation script
 * This script generates TypeScript client from OpenAPI specification
 * Works on Windows, macOS, and Linux
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🚀 Starting API client generation...\n');

try {
    // Get directories
    const rootDir = path.dirname(__dirname);
    const backendDir = path.join(rootDir, 'backend');
    const frontendDir = path.join(rootDir, 'frontend');
    
    console.log(`📁 Root: ${rootDir}`);
    console.log(`📁 Backend: ${backendDir}`);
    console.log(`📁 Frontend: ${frontendDir}\n`);
    
    // Step 1: Generate OpenAPI spec
    console.log('📋 Step 1: Generating OpenAPI specification...');
    process.chdir(backendDir);
    
    const openApiCommand = 'python -c "import app.main; import json; spec = app.main.app.openapi(); print(json.dumps(spec, indent=2))"';
    console.log(`   Running: ${openApiCommand}`);
    
    const openApiJson = execSync(openApiCommand, { 
        encoding: 'utf8',
        timeout: 30000 // 30 second timeout
    });
    
    // Step 2: Write to frontend directory
    const openApiPath = path.join(frontendDir, 'openapi.json');
    console.log(`   Writing to: ${openApiPath}`);
    fs.writeFileSync(openApiPath, openApiJson, 'utf8');
    console.log('   ✅ OpenAPI spec generated successfully\n');
    
    // Step 3: Generate TypeScript client
    console.log('🔧 Step 2: Generating TypeScript client...');
    process.chdir(frontendDir);
    
    const generateCommand = 'npm run generate-client';
    console.log(`   Running: ${generateCommand}`);
    execSync(generateCommand, { stdio: 'inherit' });
    console.log('   ✅ TypeScript client generated successfully\n');
    
    // Step 4: Format generated code
    console.log('✨ Step 3: Formatting generated code...');
    const formatCommand = 'npx biome format --write ./src/client';
    console.log(`   Running: ${formatCommand}`);
    execSync(formatCommand, { stdio: 'inherit' });
    console.log('   ✅ Code formatted successfully\n');
    
    console.log('🎉 Client generation completed successfully!');
    console.log('\n📊 Summary:');
    console.log('   • OpenAPI specification generated');
    console.log('   • TypeScript client generated');
    console.log('   • Code formatted with Biome');
    console.log('\n💡 The client is now ready to use in your frontend application.');
    
} catch (error) {
    console.error('\n❌ Error during client generation:');
    console.error(`   ${error.message}`);
    
    if (error.stdout) {
        console.error('\n📤 stdout:', error.stdout.toString());
    }
    if (error.stderr) {
        console.error('\n📥 stderr:', error.stderr.toString());
    }
    
    console.error('\n🔧 Troubleshooting tips:');
    console.error('   • Ensure Python is installed and accessible');
    console.error('   • Ensure backend dependencies are installed');
    console.error('   • Ensure you are in the correct directory');
    console.error('   • Check that the backend server can start');
    
    process.exit(1);
} finally {
    // Return to root directory
    process.chdir(path.dirname(__dirname));
}
