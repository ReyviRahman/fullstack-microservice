const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'your-super-secret-key';
const REFRESH_TOKEN_SECRET = 'kunci-refresh-panjang-rahasia';

exports.login = async (req, res) => {
    const { username, password } = req.body;

    // --- 1. HTTP 400: Bad Request (Validasi Input) ---
    if (!username || !password) {
        return res.status(400).json({ message: "Username dan password wajib diisi" });
    }

    try {
        // Ambil data user, role, DAN STATUS
        // Asumsi: Nama kolom status di database adalah 'status'
        const [users] = await db.execute(
            `SELECT u.*, ur.role 
             FROM users u 
             LEFT JOIN users_role ur ON u.id = ur.user_id 
             WHERE u.name = ?`, 
            [username]
        );

        // --- 2. HTTP 401: Unauthorized (User Tidak Ditemukan) ---
        if (users.length === 0) {
            return res.status(401).json({ message: "Username atau password salah" });
        }

        const user = users[0];

        // --- 3. VALIDASI STATUS USER AKTIF ---
        // Jika status bukan 'ACTIVE' (sesuaikan dengan value di DB kamu, misal: 1 atau 'active')
        if (!user.status) {
            // --- 4. HTTP 403: Forbidden (Dilarang Masuk meski password benar) ---
            return res.status(403).json({ 
                message: "Akun Anda dinonaktifkan. Silakan hubungi admin." 
            });
        }

        // --- 5. VERIFIKASI PASSWORD (BCRYPT) ---
        const isMatch = await bcrypt.compare(password, user.password);
        
        // --- HTTP 401: Unauthorized (Password Salah) ---
        if (!isMatch) {
            return res.status(401).json({ message: "Username atau password salah" });
        }

        // --- 6. BUAT JWT PAYLOAD (SESUAI SOAL) ---
        const payload = {
            user_id: user.id,      
            email: user.email, // Fallback jika email kosong
            role: user.role
        };

        // Expired otomatis masuk ke payload sebagai field "exp"
        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
        const refreshToken = jwt.sign(payload, REFRESH_TOKEN_SECRET, { expiresIn: '1d' });
            res.cookie('refreshToken', refreshToken, {
            httpOnly: true, // JS Frontend gak bisa baca (Anti-XSS)
            secure: false,  // Set true jika pakai HTTPS
            sameSite: 'strict',
            maxAge: 1 * 24 * 60 * 60 * 1000 // 7 hari
        });

        // --- 7. HTTP 200: OK (Berhasil) ---
        res.status(200).json({
            message: "Login sukses!",
            token: token,
            user: {
                id: user.id,
                username: user.name,
                role: user.role,
            }
        });

    } catch (error) {
        console.error(error);
        // --- 8. HTTP 500: Internal Server Error ---
        res.status(500).json({ message: "Terjadi kesalahan pada server database" });
    }
};

// --- 2. GET /me - Ambil data user dari Token ---
exports.me = async (req, res) => {
    // Ambil token dari Header Authorization
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: "Akses ditolak, token tidak ditemukan" });
    }

    try {
        // 1. Verifikasi Token
        const decoded = jwt.verify(token, JWT_SECRET);

        // 2. Ambil data terbaru dari Database berdasarkan ID di token
        // (PENTING: Agar jika user baru saja di-update/hapus, data tetap valid)
        const [users] = await db.execute(
            `SELECT u.id, u.name as username, u.email, ur.role 
             FROM users u 
             LEFT JOIN users_role ur ON u.id = ur.user_id 
             WHERE u.id = ?`,
            [decoded.user_id]
        );

        if (users.length === 0) {
            return res.status(404).json({ message: "User tidak ditemukan" });
        }

        const user = users[0];

        // 3. Kirim data user asli
        res.status(200).json({
            message: "Data user berhasil diambil",
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        // Jika token expired atau salah signature
        return res.status(403).json({ message: "Token tidak valid atau kadaluwarsa" });
    }
};

// --- 3. POST /refresh-token - Perbarui Token ---
exports.refreshToken = async (req, res) => {
    // Ambil token dari Cookies (karena kita set httpOnly tadi)
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        return res.status(401).json({ message: "Sesi habis, silakan login ulang" });
    }

    try {
        // Verifikasi Refresh Token (Pakai kunci REFRESH, bukan ACCESS)
        const decoded = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);

        // Siapkan payload baru
        const newPayload = {
            user_id: decoded.user_id,
            email: decoded.email,
            role: decoded.role
        };

        // Buat Access Token BARU (15 menit lagi)
        const newAccessToken = jwt.sign(newPayload, JWT_SECRET, { expiresIn: '15m' });

        // Kirim ke Frontend
        res.json({ accessToken: newAccessToken });

    } catch (error) {
        return res.status(403).json({ message: "Refresh token tidak valid" });
    }
};

// --- 3. LOGOUT (Penting) ---
exports.logout = (req, res) => {
    // Hapus cookie refresh token
    res.clearCookie('refreshToken');
    res.json({ message: "Logout berhasil" });
};