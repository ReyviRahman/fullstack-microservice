const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const JWT_SECRET = 'your-super-secret-key'; 

// --- 2. DYNAMIC RBAC MIDDLEWARE (Sesuai Request Tabel) ---
const rbacMiddleware = (req, res, next) => {
    // Jika tidak ada user (misal rute public), skip check role
    if (!req.user) return next(); 

    const { role } = req.user; // Ambil role dari token (ADMIN / PEMBELI)
    const method = req.method; // GET, POST, PUT, DELETE
    const url = req.url;       // /products, /cart, dll

    // --- A. MODULE USERS (Service RBAC) ---
    // Aturan: Semua method (GET, POST, PUT, DELETE) hanya untuk ADMIN
    if (url.includes('/users') || url.includes('_users')) {
        if (role !== 'ADMIN') {
            return res.status(403).json({ message: "Akses Ditolak: Hanya ADMIN boleh kelola User" });
        }
    }

    // --- B. MODULE PRODUCTS (Master Service) ---
    if (url.includes('/products')) {
        // 1. GET: Boleh ADMIN dan PEMBELI
        if (method === 'GET') {
            if (!['ADMIN', 'PEMBELI'].includes(role)) {
                return res.status(403).json({ message: "Akses Ditolak" });
            }
        } 
        // 2. POST, PUT, DELETE: Hanya ADMIN
        else if (['POST', 'PUT', 'DELETE'].includes(method)) {
            if (role !== 'ADMIN') {
                return res.status(403).json({ message: "Akses Ditolak: Hanya ADMIN boleh ubah Data Produk" });
            }
        }
    }

    // --- C. MODULE CART & CHECKOUT (Transaksi Service) ---
    // Aturan: Hanya PEMBELI
    if (url.includes('/cart') || url.includes('/checkout')) {
        if (role !== 'PEMBELI') {
            return res.status(403).json({ message: "Akses Ditolak: Fitur ini khusus PEMBELI" });
        }
    }

    // --- D. MODULE TRANSACTIONS (Transaksi Service) ---
    if (url.includes('/transactions')) {
        // 1. PUT .../pay (Verifikasi Bayar): Hanya ADMIN
        // Kita cek apakah URL mengandung kata '/pay' dan method-nya PUT
        if (method === 'PUT' && url.includes('/pay')) {
            if (role !== 'ADMIN') {
                return res.status(403).json({ message: "Akses Ditolak: Hanya ADMIN boleh verifikasi pembayaran" });
            }
        }
        // 2. GET (Lihat Riwayat): Hanya PEMBELI (Sesuai request kamu)
        else if (method === 'GET') {
            if (role !== 'PEMBELI') {
                return res.status(403).json({ message: "Akses Ditolak: Hanya PEMBELI boleh lihat transaksinya" });
            }
        }
    }

    // Jika lolos semua pengecekan di atas, lanjut ke Proxy
    next();
};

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
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

app.use('/api', authMiddleware, rbacMiddleware, createProxyMiddleware({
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