const express = require('express');
const app = express();
const userRoutes = require('./routes/userRoutes');

app.use((req, res, next) => {
    if (req.headers['x-internal-key'] !== 'gateway-secret') {
        return res.status(403).json({ message: "Ditolak! Key tidak masuk" });
    }
    next();
});
app.use(express.json());
app.use('/', userRoutes);

app.listen(3002, () => console.log('RBAC Service running on port 3002'));