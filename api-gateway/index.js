const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const JWT_SECRET = 'your-super-secret-key'; 

const authMiddleware = (req, res, next) => {
    // ByPass untuk Rute Public
    if (req.url.includes('/login') || req.url.includes('/refresh-token')) {
        return next();
    }

    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: "Akses ditolak! Token tidak ditemukan." });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = {
            id: decoded.user_id,  
            role: decoded.role,   
            email: decoded.email  
        };

        next();
    } catch (err) {
        return res.status(401).json({ message: "Token tidak valid" });
    }
};

app.use(cors({
    origin: 'http://localhost:5173', 
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use('/api', authMiddleware, createProxyMiddleware({
    changeOrigin: true,
    on: {
        proxyReq: (proxyReq, req, res) => {
            proxyReq.setHeader('x-internal-key', 'gateway-secret');
        },
    },
    router: function(req) {
        if (req.url.includes('/products')) return 'http://master-service:3001';
        if (req.url.includes('/users') || req.url.includes('_users')) return 'http://rbac-service:3002';
        if (req.url.includes('/cart') || req.url.includes('/checkout') || req.url.includes('/transactions')) return 'http://transaksi-service:3003';
        return 'http://auth-service:3000';
    },
}));

app.get('/', (req, res) => res.send("API Gateway Aktif dengan JWT & Security"));
app.listen(8080, () => console.log('Gateway running on port 8080'));