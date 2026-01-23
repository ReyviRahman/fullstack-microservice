const db = require('../config/db');
const bcrypt = require('bcrypt'); 

exports.getAllUsers = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id, name, email, status FROM users');
        res.json({ message: "List data user", data: rows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.addUser = async (req, res) => {
    const { name, email, password, role } = req.body; // Terima 'role' juga dari input
    
    // Ambil koneksi khusus untuk transaksi
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction(); // Mulai transaksi

        // 1. Hash Password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // 2. Insert ke tabel users
        const [userResult] = await connection.query(
            'INSERT INTO users (name, email, password, status) VALUES (?, ?, ?, ?)', 
            [name, email, hashedPassword, true] // Default status aktif
        );

        const newUserId = userResult.insertId;

        // 3. Insert ke tabel users_role
        // Role harus 'ADMIN' atau 'PEMBELI' sesuai ENUM kita
        await connection.query(
            'INSERT INTO users_role (user_id, role) VALUES (?, ?)', 
            [newUserId, role || 'PEMBELI'] // Default role jika tidak diisi
        );

        await connection.commit(); // Simpan permanen ke DB jika semua sukses
        
        res.status(201).json({ 
            message: "User dan Role berhasil ditambah", 
            userId: newUserId 
        });

    } catch (error) {
        await connection.rollback(); // Batalkan semua jika ada satu saja yang gagal
        res.status(500).json({ 
            message: "Gagal menambah user", 
            error: error.message 
        });
    } finally {
        connection.release(); // Kembalikan koneksi ke pool
    }
};