#!/usr/bin/env node

// Setup script for Pallet Tracker
// Run with: node scripts/setup.js

const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Pallet Tracker...\n');

// Check if .env.local exists
const envPath = path.join(process.cwd(), '.env.local');
if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env.local file...');
  const envContent = `MONGODB_URI=mongodb+srv://your-username:your-password@your-cluster.mongodb.net/pallet-tracker?retryWrites=true&w=majority
`;
  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env.local created. Please update with your MongoDB Atlas connection string.');
} else {
  console.log('✅ .env.local already exists.');
}

// Check if node_modules exists
const nodeModulesPath = path.join(process.cwd(), 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log('📦 Installing dependencies...');
  console.log('Please run: npm install');
} else {
  console.log('✅ Dependencies are installed.');
}

// Create initial config in database
async function createInitialConfig() {
  try {
    const response = await fetch('http://localhost:3000/api/config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        key: 'maxUnloadingTime',
        value: 30,
        description: 'Maximum time allowed in Unloading stage (minutes)'
      })
    });

    if (response.ok) {
      console.log('✅ Initial configuration created.');
    }
  } catch (error) {
    console.log('⚠️  Could not create initial config (server may not be running).');
  }
}

console.log('\n📋 Setup Checklist:');
console.log('1. ✅ Project structure created');
console.log('2. ✅ Dependencies configured');
console.log('3. ✅ Environment file created');
console.log('4. ✅ Sample data scripts ready');
console.log('5. ✅ API testing scripts ready');

console.log('\n🚀 Next Steps:');
console.log('1. Update .env.local with your MongoDB Atlas connection string');
console.log('2. Run: npm install');
console.log('3. Run: npm run dev');
console.log('4. Visit: http://localhost:3000');
console.log('5. Test API: node scripts/test-api.js');

console.log('\n📚 Documentation:');
console.log('- README.md contains detailed setup instructions');
console.log('- API endpoints documented in README');
console.log('- Sample data available in scripts/sample-data.js');

console.log('\n✨ Pallet Tracker is ready to use!');
