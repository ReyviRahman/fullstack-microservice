const express = require('express');
const app = express();
app.use(express.json());

// Menyesuaikan rute dengan yang dikirim Gateway: /users, /add_users, dst.
app.get('/users', (req, res) => {
    res.json({ message: "List data user (RBAC Service)", data: [] });
});

app.post('/add_users', (req, res) => {
    res.status(201).json({ message: "User berhasil ditambah", data: req.body });
});

app.put('/update_users/:id', (req, res) => {
    res.json({ message: `User ${req.params.id} berhasil diupdate` });
});

app.delete('/delete_users/:id', (req, res) => {
    res.json({ message: `User ${req.params.id} berhasil dihapus` });
});

app.listen(3002, () => console.log('RBAC Service running on port 3002'));