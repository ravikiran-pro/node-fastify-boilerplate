const express = require('express');
const path = require('path');
require('dotenv').config();
const app = express();
const PORT = process.env.FRONTEND_PORT || 3001;

// Serve environment configuration to frontend (must come before static files)
app.get('/config.js', (req, res) => {
    const config = {
        BACKEND_URL: process.env.BACKEND_URL || 'http://localhost:3000',
        FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3001',
        API_BASE_URL: process.env.BACKEND_URL || 'http://localhost:3000',
        GOOGLE_OAUTH_URL: `${process.env.BACKEND_URL || 'http://localhost:3000'}/auth/google`,
        MICROSOFT_OAUTH_URL: `${process.env.BACKEND_URL || 'http://localhost:3000'}/auth/microsoft`,
        MFA_SETUP_URL: `${process.env.BACKEND_URL || 'http://localhost:3000'}/api/v1/mfa/setup`,
        MFA_VERIFY_URL: `${process.env.BACKEND_URL || 'http://localhost:3000'}/api/v1/mfa/verify`,
        USER_INFO_URL: `${process.env.BACKEND_URL || 'http://localhost:3000'}/api/v1/users`,
    };
    
    res.setHeader('Content-Type', 'application/javascript');
    res.send(`window.APP_CONFIG = ${JSON.stringify(config, null, 2)};`);
});

// Serve static files
app.use(express.static(path.join(__dirname)));

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});



// Serve mfa-setup.html
app.get('/mfa-setup', (req, res) => {
    res.sendFile(path.join(__dirname, 'mfa-setup.html'));
});

// Start server
app.listen(PORT, () => {
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:3000';
    console.log(`🚀 Frontend server running on http://localhost:${PORT}`);
    console.log(`📱 Open your browser and visit: http://localhost:${PORT}`);
    console.log(`🔗 Backend API is running on: ${backendUrl}`);
    console.log('');
    console.log('📋 Available OAuth endpoints:');
    console.log(`   - Google: ${backendUrl}/auth/google`);
    console.log(`   - Microsoft: ${backendUrl}/auth/microsoft`);
    console.log('');
    console.log('🎯 Test the complete OAuth + MFA flow!');
}); 