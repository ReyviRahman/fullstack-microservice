const express = require('express');
const app = express();
const masterRoutes = require('./routes/masterRoutes');

// master-service/index.js
app.use((req, res, next) => {
    if (req.headers['x-internal-key'] !== 'gateway-secret') {
        return res.status(403).json({ message: "Ditolak! Key tidak masuk" });
    }
    next();
});
app.use(express.json());
// Daftarkan rute setelah middleware keamanan
app.use('/', masterRoutes);

app.listen(3001, () => console.log('Master Service berjalan di port 3001 dengan proteksi Gateway'));