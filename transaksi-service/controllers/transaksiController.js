const db = require('../config/db');
const bcrypt = require('bcrypt'); 

exports.addToCart = async (req, res) => {
    try {
        const { produk_id, harga, pembeli_id } = req.body;

        if (!produk_id || !harga || !pembeli_id) {
            return res.status(400).json({ message: "Data tidak lengkap" });
        }

        await db.query(
            `INSERT INTO keranjang (pembeli_id, produk_id, harga) 
             VALUES (?, ?, ?)`,
            [pembeli_id, produk_id, harga]
        );

        res.status(201).json({ message: "Produk masuk keranjang (Belum Checkout)" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

exports.getCart = async (req, res) => {
    res.json({ message: `Isi keranjang user ${req.params.PEMBELI_id}` });
};

exports.checkout = async (req, res) => {
    try {
        const { pembeli_id } = req.body; // Identitas user yang mau checkout

        // 1. Cek barang di keranjang user yang BELUM di-checkout (transaksi_id IS NULL)
        const [items] = await db.query(
            `SELECT * FROM keranjang 
             WHERE pembeli_id = ? AND transaksi_id IS NULL`,
            [pembeli_id]
        );

        if (items.length === 0) {
            return res.status(400).json({ message: "Keranjang kosong, tidak bisa checkout" });
        }

        // 2. Hitung Total Harga
        // reduce adalah cara JS menjumlahkan array object
        const totalHarga = items.reduce((sum, item) => sum + parseFloat(item.harga), 0);

        // 3. Buat Data di Tabel TRANSAKSI
        const kodeBilling = 'INV-' + Date.now() + Math.floor(Math.random() * 1000);
        
        const [newTrans] = await db.query(
            `INSERT INTO transaksi (kode_billing, pembeli_id, total_harga, status, created_at) 
             VALUES (?, ?, ?, 'BELUM_DIBAYAR', NOW())`,
            [kodeBilling, pembeli_id, totalHarga]
        );

        const newTransaksiId = newTrans.insertId;

        // 4. UPDATE tabel KERANJANG
        // Masukkan ID transaksi baru ke barang-barang tadi agar statusnya "sudah dipesan"
        await db.query(
            `UPDATE keranjang 
             SET transaksi_id = ? 
             WHERE pembeli_id = ? AND transaksi_id IS NULL`,
            [newTransaksiId, pembeli_id]
        );

        res.status(201).json({
            message: "Checkout berhasil, silahkan lakukan pembayaran",
            data: {
                transaksi_id: newTransaksiId,
                kode_billing: kodeBilling,
                total_bayar: totalHarga,
                jumlah_item: items.length
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Checkout Gagal", error: error.message });
    }
};

exports.transactionHistory = async (req, res) => {
    res.json({ message: `Riwayat transaksi user ${req.params.PEMBELI_id}` });
};

exports.updateTranscation = async (req, res) => {
    res.json({ message: `Transaksi ${req.params.id} telah dibayar` });
};

