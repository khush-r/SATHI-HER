// test-env.js - CommonJS version
require('dotenv').config();

console.log('✅ Environment Variables Loaded:');
console.log('PORT:', process.env.PORT);
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('MONGODB_URI:', process.env.MONGODB_URI ? '✅ Set' : '❌ Missing');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? '✅ Set' : '❌ Missing');
console.log('EMAIL_USER:', process.env.EMAIL_USER ? '✅ Set' : '❌ Missing');
console.log('GOOGLE_MAPS_API_KEY:', process.env.GOOGLE_MAPS_API_KEY ? '✅ Set' : '❌ Missing');

// Check critical variables
const required = ['PORT', 'MONGODB_URI', 'JWT_SECRET'];
const missing = required.filter(key => !process.env[key]);

console.log('\n📋 Required Variables Check:');
if (missing.length > 0) {
    console.log('❌ Missing required variables:', missing.join(', '));
} else {
    console.log('✅ All required variables are set!');
}

// Show MongoDB URI (hide password)
const mongoUri = process.env.MONGODB_URI;
if (mongoUri) {
    const hidden = mongoUri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@');
    console.log('\n📁 MongoDB URI:', hidden);
}

console.log('\n🚀 Your backend is ready to start!');
console.log('Run: npm run dev');