const db = require('../config/db');
const bcrypt = require('bcrypt'); 

exports.getAllUsers = async (req, res) => {
    try {
        // PERBAIKAN:
        // 1. Tambah u.username
        // 2. JOIN ke tabel users_role untuk ambil ur.role
        const query = `
            SELECT u.id, u.name, u.username, u.email, u.status, ur.role 
            FROM users u
            LEFT JOIN users_role ur ON u.id = ur.user_id
            ORDER BY u.id DESC
        `;
        
        const [rows] = await db.query(query);
        
        res.json({ 
            message: "List data user", 
            data: rows 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

exports.addUser = async (req, res) => {
    const { name, email, username, password, role, status} = req.body; // Terima 'role' juga dari input
    
    // Ambil koneksi khusus untuk transaksi
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction(); // Mulai transaksi

        // 1. Hash Password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // 2. Insert ke tabel users
        const [userResult] = await connection.query(
            'INSERT INTO users (name, email, username, password, status) VALUES (?, ?, ?, ?, ?)', 
            [name, email, username, hashedPassword, status] 
        );

        const newUserId = userResult.insertId;

        // 3. Insert ke tabel users_role
        // Role harus 'ADMIN' atau 'PEMBELI' sesuai ENUM kita
        await connection.query(
            'INSERT INTO users_role (user_id, role) VALUES (?, ?)', 
            [newUserId, role] // Default role jika tidak diisi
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

exports.updateUser = async (req, res) => {
    // ID biasanya diambil dari params URL (/users/:id), sisanya dari body
    const { id } = req.params; 
    const { name, email, username, password, role, status } = req.body;

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction(); // Mulai transaksi

        // --- 1. SIAPKAN QUERY DINAMIS UNTUK TABEL USERS ---
        // Kita pakai teknik ini agar password tidak tertimpa kosong jika user tidak input password baru
        let sql = 'UPDATE users SET name=?, email=?, username=?, status=?';
        let values = [name, email, username, status];

        // Cek apakah ada password baru?
        if (password) {
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(password, saltRounds);
            
            sql += ', password=?'; // Tambah kolom password ke query
            values.push(hashedPassword); // Tambah value hash ke array
        }

        sql += ' WHERE id=?';
        values.push(id);

        // Eksekusi Update User
        const [updateResult] = await connection.query(sql, values);

        // Validasi: Jika tidak ada baris yang ter-update, berarti ID tidak ditemukan
        if (updateResult.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ message: "User tidak ditemukan" });
        }

        // --- 2. UPDATE ROLE DI TABEL USERS_ROLE ---
        // Kita update role berdasarkan user_id
        if (role) {
            await connection.query(
                'UPDATE users_role SET role = ? WHERE user_id = ?',
                [role, id]
            );
        }

        await connection.commit(); // Simpan permanen

        res.status(200).json({ 
            message: "Data user berhasil diperbarui",
            userId: id
        });

    } catch (error) {
        await connection.rollback(); // Batalkan jika error
        console.error(error);
        res.status(500).json({ 
            message: "Gagal mengupdate user", 
            error: error.message 
        });
    } finally {
        connection.release(); // Tutup koneksi
    }
};

exports.deleteUser = async (req, res) => {
    const { id } = req.params; // Ambil ID dari URL parameter

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction(); // Mulai Transaksi

        // 1. Hapus dulu Role-nya (Tabel Anak)
        // Kita hapus semua role yang terkait dengan user_id ini
        await connection.query('DELETE FROM users_role WHERE user_id = ?', [id]);

        // 2. Baru hapus User-nya (Tabel Induk)
        const [result] = await connection.query('DELETE FROM users WHERE id = ?', [id]);

        // Cek apakah ada data yang terhapus?
        if (result.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ message: "User tidak ditemukan" });
        }

        await connection.commit(); // Hapus permanen jika sukses

        res.status(200).json({ 
            message: "User berhasil dihapus",
            deletedId: id
        });

    } catch (error) {
        await connection.rollback(); // Batalkan jika ada error
        console.error("Gagal hapus user:", error);
        res.status(500).json({ 
            message: "Terjadi kesalahan saat menghapus user", 
            error: error.message 
        });
    } finally {
        connection.release(); // Tutup koneksi
    }
};