const db = require('../config/db');
const bcrypt = require('bcrypt'); 

exports.getProducts = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM produk ORDER BY id DESC');
        res.status(200).json({
            message: "Data produk berhasil diambil",
            data: rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal mengambil data produk", error: error.message });
    }
};

// --- 2. POST: Tambah Produk Baru ---
exports.createProduct = async (req, res) => {
    const { name, harga } = req.body;

    // Validasi sederhana
    if (!name || !harga) {
        return res.status(400).json({ message: "Nama dan Harga wajib diisi" });
    }

    if (Number(harga) < 0) {
        return res.status(400).json({ message: "Harga tidak boleh negatif" });
    }

    try {
        const [result] = await db.query(
            'INSERT INTO produk (name, harga) VALUES (?, ?)',
            [name, harga]
        );

        res.status(201).json({
            message: "Produk berhasil ditambahkan",
            data: {
                id: result.insertId,
                name,
                harga
            }
        });
    } catch (error) {
        // Handle Error Unik (Nama Kembar)
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: "Nama produk sudah ada, gunakan nama lain." });
        }
        // Handle Error Check Constraint (Harga Negatif) - MySQL 8.0.16+
        if (error.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
            return res.status(400).json({ message: "Harga tidak boleh negatif." });
        }

        console.error(error);
        res.status(500).json({ message: "Gagal menambah produk", error: error.message });
    }
};

// --- 3. PUT: Update Produk ---
exports.updateProduct = async (req, res) => {
    const { id } = req.params;
    const { name, harga } = req.body;

    if (Number(harga) < 0) {
        return res.status(400).json({ message: "Harga tidak boleh negatif" });
    }

    try {
        const [result] = await db.query(
            'UPDATE produk SET name = ?, harga = ? WHERE id = ?',
            [name, harga, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Produk tidak ditemukan" });
        }

        res.status(200).json({
            message: "Produk berhasil diperbarui",
            data: { id, name, harga }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: "Nama produk sudah digunakan oleh produk lain." });
        }
        console.error(error);
        res.status(500).json({ message: "Gagal mengupdate produk", error: error.message });
    }
};

// --- 4. DELETE: Hapus Produk ---
exports.deleteProduct = async (req, res) => {
    const { id } = req.params;

    try {
        const [result] = await db.query('DELETE FROM produk WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Produk tidak ditemukan" });
        }

        res.status(200).json({ message: "Produk berhasil dihapus" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal menghapus produk", error: error.message });
    }
};