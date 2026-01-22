const express = require('express');
const app = express();
app.use(express.json());

// Endpoint Keranjang
app.post('/cart/add', (req, res) => {
    res.status(201).json({ message: "Produk ditambah ke keranjang" });
});

app.get('/cart/:PEMBELI_id', (req, res) => {
    res.json({ message: `Isi keranjang user ${req.params.PEMBELI_id}` });
});

// Endpoint Checkout & Transaksi
app.post('/checkout', (req, res) => {
    res.status(201).json({ message: "Checkout berhasil, tagihan dibuat" });
});

app.get('/transactions/:PEMBELI_id', (req, res) => {
    res.json({ message: `Riwayat transaksi user ${req.params.PEMBELI_id}` });
});

app.put('/transactions/:id/pay', (req, res) => {
    res.json({ message: `Transaksi ${req.params.id} telah dibayar` });
});

app.listen(3003, () => console.log('Transaksi Service running on port 3003'));