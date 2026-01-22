const express = require('express');
const app = express();

app.use(express.json());

// 1. GET /products - List produk
app.get('/products', (req, res) => {
    res.status(200).json({
        message: "Daftar produk berhasil diambil (Master Service)",
        data: [
            { id: 1, nama: "Benang Rajut Woll", harga: 15000 },
            { id: 2, nama: "Jarum Crochet", harga: 10000 }
        ]
    });
});

// 2. POST /products - Tambah produk
app.post('/products', (req, res) => {
    res.status(201).json({
        message: "Produk berhasil ditambahkan! (Master Service)",
        data: req.body
    });
});

// 3. PUT /products/:id - Update produk
app.put('/products/:id', (req, res) => {
    const id = req.params.id;
    res.status(200).json({
        message: `Produk dengan ID ${id} berhasil diupdate! (Master Service)`,
        updatedData: req.body
    });
});

// 4. DELETE /products/:id - Hapus produk
app.delete('/products/:id', (req, res) => {
    const id = req.params.id;
    res.status(200).json({
        message: `Produk dengan ID ${id} berhasil dihapus! (Master Service)`
    });
});

// Health check
app.get('/health', (req, res) => res.send("Master Service is running"));

app.listen(3001, () => console.log('Master Service berjalan di port 3001'));