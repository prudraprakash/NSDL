const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = 3001;

// 1. Fully enable CORS for the React frontend hitting this proxy
app.use(cors({
  origin: true,
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'pass_key', 'Geo-Location', 'User-Agent', 'key'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));

// 2. Setup the proxy middleware for Encryption Service
app.use('/api/encr-decr', createProxyMiddleware({
  target: 'https://encr-decr.iserveu.online', 
  changeOrigin: true,
  pathRewrite: { '^/api/encr-decr': '' },
  onProxyReq: (proxyReq, req, res) => {
    console.log(`[Proxy] Crypto API -> ${proxyReq.path}`);
  }
}));

// 3. Setup the proxy middleware for Auth Service
app.use('/api/auth', createProxyMiddleware({
  target: 'https://services-encr.iserveu.online', 
  changeOrigin: true,
  pathRewrite: { '^/api/auth': '/dev/nsdlab-internal' },
  onProxyReq: (proxyReq, req, res) => {
    console.log(`[Proxy] Auth API -> ${proxyReq.path}`);
  }
}));

// 4. Setup the proxy middleware for User Mgmt Service
app.use('/api/mgmt', createProxyMiddleware({
  target: 'https://services.iserveu.online', 
  changeOrigin: true,
  pathRewrite: { '^/api/mgmt': '/dev/nsdlab-internal/user-mgmt' },
  onProxyReq: (proxyReq, req, res) => {
    console.log(`[Proxy] Mgmt API -> ${proxyReq.path}`);
  }
}));

app.listen(PORT, () => {
  console.log(`===========================================`);
  console.log(`  NSDL CORS Proxy running on port ${PORT}  `);
  console.log(`  React should communicate with: `);
  console.log(`  http://localhost:${PORT}/api `);
  console.log(`===========================================`);
});
