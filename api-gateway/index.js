const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();

app.use('/api', createProxyMiddleware({
    target: 'http://auth-service:3000', 
    changeOrigin: true,
    router: function(req) {
        if (req.url.includes('/products')) return 'http://master-service:3001';
        if (req.url.includes('/users') || req.url.includes('_users')) return 'http://rbac-service:3002';
        if (req.url.includes('/cart') || req.url.includes('/checkout') || req.url.includes('/transactions')) return 'http://transaksi-service:3003';
        
        return 'http://auth-service:3000';
    },
}));

app.get('/', (req, res) => res.send("API Gateway Aktif dengan Router"));

app.listen(8080, () => console.log('Gateway running on port 8080'));