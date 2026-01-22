const express = require('express');
const app = express();

app.use(express.json());

// 1. POST /login - Autentikasi user
app.post('/login', (req, res) => {
    res.status(200).json({
        message: "Login sukses! (Auth Service)",
        token: "mock-jwt-token-12345"
    });
});

// 2. GET /me - Ambil data user & role
app.get('/me', (req, res) => {
    res.status(200).json({
        message: "Data user berhasil diambil (Auth Service)",
        user: {
            id: 1,
            username: "olivia_admin",
            role: "ADMIN"
        }
    });
});

// 3. POST /refresh-token - Perbarui token
app.post('/refresh-token', (req, res) => {
    res.status(200).json({
        message: "Token berhasil diperbarui! (Auth Service)",
        new_token: "mock-new-jwt-token-67890"
    });
});

app.listen(3000, () => console.log('Auth Service running on port 3000'));