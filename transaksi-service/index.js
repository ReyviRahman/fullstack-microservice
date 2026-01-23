const express = require('express');
const app = express();
const transaksiRoutes = require('./routes/transaksiRoutes');

app.use((req, res, next) => {
    if (req.headers['x-internal-key'] !== 'gateway-secret') {
        return res.status(403).json({ message: "Ditolak! Key tidak masuk" });
    }
    next();
});
app.use(express.json());
app.use('/', transaksiRoutes);

app.listen(3003, () => console.log('Transaksi Service running on port 3003'));